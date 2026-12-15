import random
from datetime import UTC, date, datetime, timedelta
from decimal import Decimal

from django.core.management.base import BaseCommand
from django.db import transaction

from catalog.models import Game, ReviewWeek
from geography.country_table import ensure_countries
from geography.models import ProfileCountryCount, ProfileSample
from pricing.models import PriceChange

SEED = 731
DEFAULT_LIMIT = 40
REGULAR_PRICES = (9.99, 14.99, 19.99, 29.99, 39.99, 59.99)
CUTS = (10, 25, 33, 50, 66, 75, 90)
# Soldes Steam : (mois, jour de début, durée en jours).
SALES = ((3, 14, 7), (6, 25, 14), (11, 25, 7), (12, 21, 14))
FIRST_YEAR = 2021
PRICE_COUNTRY = "FR"
CURRENCY = "EUR"
# Pays déclarés, du plus au moins courant dans le mélange (poids relatifs).
PROFILE_COUNTRIES = {
    "US": 22, "RU": 12, "DE": 9, "BR": 8, "GB": 6, "FR": 6, "PL": 5, "TR": 4, "CA": 4,
    "CN": 3, "UA": 3, "ES": 3, "SE": 2, "AU": 2, "IT": 2, "NL": 2, "MX": 2, "JP": 1, "KR": 1,
    "AR": 1,
}  # fmt: skip
# Avis d'exemple : (appid, semaine de la chute). Ratio positif stable, puis une semaine effondrée.
REVIEW_BOMBINGS = ((553850, 8), (218620, 6), (220, 9))
REVIEW_WEEKS = 12
STABLE_SHARE = 0.86
BOMBED_SHARE = 0.38
REVIEWS_PER_WEEK = 420
PROFILES_PER_GAME = 300
WITHOUT_COUNTRY_SHARE = 0.55


def _sale_dates(year: int) -> list[tuple[datetime, datetime]]:
    windows = []
    for month, day, length in SALES:
        start = datetime(year, month, day, 18, tzinfo=UTC)
        windows.append((start, start + timedelta(days=length)))
    return windows


class Command(BaseCommand):
    help = (
        "DONNÉES D'EXEMPLE pour la démo : prix, pays des profils et review bombings inventés, "
        "afin que /price-history et /profile-map s'affichent. À dire à l'oral : ce ne sont pas "
        "des relevés réels. Rejouable : remplace ses propres lignes."
    )

    def add_arguments(self, parser):
        parser.add_argument(
            "--limit", type=int, default=DEFAULT_LIMIT, help="jeux les plus possédés"
        )

    @transaction.atomic
    def handle(self, *args, **options):
        rng = random.Random(SEED)
        games = list(
            Game.objects.filter(is_free=False, owners_mid__isnull=False).order_by("-owners_mid")[
                : options["limit"]
            ]
        )
        free = list(Game.objects.filter(owners_mid__isnull=False).order_by("-owners_mid")[:15])
        games += [game for game in free if game not in games]
        codes = ensure_countries({PRICE_COUNTRY, *PROFILE_COUNTRIES})
        if PRICE_COUNTRY not in codes:
            self.stderr.write("Pays FR absent de geography.country_table.")
            return
        self._seed_prices(rng, games)
        self._seed_profiles(rng, games)
        self._seed_review_bombings(rng)
        self.stdout.write(
            self.style.WARNING("Données d'exemple écrites : à annoncer comme telles.")
        )

    def _seed_prices(self, rng: random.Random, games: list[Game]) -> None:
        PriceChange.objects.filter(country_id=PRICE_COUNTRY).delete()
        this_year = date.today().year
        rows = []
        for game in games:
            regular = Decimal(str(rng.choice(REGULAR_PRICES)))
            for year in range(
                max(FIRST_YEAR, game.release_date.year if game.release_date else FIRST_YEAR),
                this_year + 1,
            ):
                for start, end in _sale_dates(year):
                    if rng.random() < 0.35 or end > datetime.now(UTC):
                        continue
                    cut = rng.choice(CUTS)
                    sale = (regular * (100 - cut) / 100).quantize(Decimal("0.01"))
                    for moment, price, applied in ((start, sale, cut), (end, regular, 0)):
                        rows.append(
                            PriceChange(
                                game=game, country_id=PRICE_COUNTRY, changed_at=moment,
                                currency=CURRENCY, price=price, regular=regular, cut=applied,
                            )
                        )  # fmt: skip
        PriceChange.objects.bulk_create(rows, ignore_conflicts=True)
        self.stdout.write(f"{len(rows)} changements de prix pour {len(games)} jeux.")

    def _seed_profiles(self, rng: random.Random, games: list[Game]) -> None:
        day = date.today()
        ProfileCountryCount.objects.filter(date=day).delete()
        ProfileSample.objects.filter(date=day).delete()
        codes = list(PROFILE_COUNTRIES)
        weights = list(PROFILE_COUNTRIES.values())
        samples, counts = [], []
        for game in games:
            profiles = int(PROFILES_PER_GAME * rng.uniform(0.7, 1.3))
            without = int(profiles * WITHOUT_COUNTRY_SHARE * rng.uniform(0.9, 1.1))
            located = profiles - without
            tally: dict[str, int] = {}
            for code in rng.choices(codes, weights=weights, k=located):
                tally[code] = tally.get(code, 0) + 1
            samples.append(
                ProfileSample(game=game, date=day, profiles=profiles, without_country=without)
            )
            counts += [
                ProfileCountryCount(game=game, country_id=code, date=day, profiles=number)
                for code, number in tally.items()
            ]
        ProfileSample.objects.bulk_create(samples)
        ProfileCountryCount.objects.bulk_create(counts)
        self.stdout.write(f"{len(samples)} échantillons de profils, {len(counts)} lignes pays.")

    def _seed_review_bombings(self, rng: random.Random) -> None:
        """Quelques jeux avec une chute d'avis positifs bien nette, sans toucher aux vrais relevés."""
        last_monday = date.today() - timedelta(days=date.today().weekday())
        rows = []
        for appid, bombed_index in REVIEW_BOMBINGS:
            game = Game.objects.filter(appid=appid).first()
            if not game or game.review_weeks.exists():
                continue
            for index in range(REVIEW_WEEKS):
                total = int(REVIEWS_PER_WEEK * rng.uniform(0.8, 1.2))
                share = (
                    BOMBED_SHARE
                    if index == bombed_index
                    else STABLE_SHARE + rng.uniform(-0.03, 0.03)
                )
                start = last_monday - timedelta(weeks=REVIEW_WEEKS - index)
                rows.append(
                    ReviewWeek(
                        game=game,
                        week_start=start,
                        positive=int(total * share),
                        negative=total - int(total * share),
                    )
                )
        ReviewWeek.objects.bulk_create(rows, ignore_conflicts=True)
        self.stdout.write(f"{len(rows)} semaines d'avis d'exemple (review bombings).")
