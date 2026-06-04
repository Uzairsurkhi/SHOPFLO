# Swag Labs Test Automation

Playwright + pytest automation for [saucedemo.com](https://www.saucedemo.com/) covering **38 positive/negative** cases (`tests/test_positive.py`, `tests/test_negative.py`), aligned with `SwagLabs_Ecommerce_TestCases.csv`.

## Framework choice

| Layer | Choice | Why |
|-------|--------|-----|
| **Browser** | **Playwright (Python)** | Auto-waiting on actions/assertions cuts flaky UI tests; stable selectors via `data-test` and roles; built-in trace/video on failure. |
| **Runner** | **pytest** | Markers (`positive` / `negative`), fixtures, parametrization, HTML and xdist plugins. |
| **Design** | **Page Object Model** | `pages/` isolates login, inventory, cart, checkout—UI changes touch one file. |

**Why Playwright over Selenium?** For this SPA (dynamic cart badge, multi-step checkout, inline errors), Playwright needs less explicit wait code and fewer stale-element retries. Selenium remains a valid choice for teams standardized on WebDriver; this repo optimizes for speed and maintainability on saucedemo.

## Quick start

```bash
cd saucedemo-automation
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
playwright install chromium   # required unless USE_SYSTEM_CHROME=1
pytest -m positive          # POS-001 … POS-020
pytest -m negative          # NEG-001 … NEG-018
pytest                      # all tests
pytest --headed             # visible browser
```

**Credentials:** `standard_user` / `secret_sauce` (also `locked_out_user`, `problem_user` for negative cases).

## Project layout

```
saucedemo-automation/
├── config.py              # URLs and users
├── conftest.py            # Browser + logged-in fixtures
├── pages/                 # Page objects
├── tests/
│   ├── test_positive.py   # POS-001 … POS-020
│   └── test_negative.py   # NEG-001 … NEG-018
├── pytest.ini
└── requirements.txt
```

## Extension plan

**Parallelisation** — Run suites concurrently with pytest-xdist: `pytest -n auto -m "positive or negative"`. In CI, split jobs by marker (`positive` vs `negative`) on separate workers. Each test uses an isolated browser context; avoid sharing cart state except when explicitly testing reset/logout.

**Reporting** — Short term: `pytest --html=reports/report.html --self-contained-html`. Add Playwright trace on failure: `pytest --tracing retain-on-failure` and open traces in Playwright Trace Viewer. Medium term: **Allure** (`allure-pytest`) for history, screenshots, and environment tags. Optional post-run script: map `test_pos_*` / `test_neg_*` results into CSV **Actual** / **Status** columns.

**CI** — GitHub Actions: `pip install -r requirements.txt` → `playwright install --with-deps chromium` → `pytest -m "positive or negative" --junitxml=reports/junit.xml`. Gate merges on P0/P1 markers if you tag them in `pytest.ini`.
