# Exam Radar deployment

Use this repository root, not the parent desktop directory. Only push tracked files. The reviewed library, scans and local SQLite database must stay private.

## Production setup

1. Use the [Exam Radar repository](https://github.com/HarshaBM-25/exam_radar) on branch `main`.
2. Import the repository in [Vercel](https://vercel.com/new). Set **Root Directory** to `frontend`. Use Other with Node 22 and the checked-in [Vercel configuration](frontend/vercel.json). The initial deployment establishes the production domain. The demo works without a parser.
3. Create a [Render Blueprint](https://render.com/docs/blueprint-spec) from the same repository using [render.yaml](render.yaml) at the repository root. The Blueprint sets **Root Directory** to `backend`. For manual setup use `pip install -r requirements.txt` and `uvicorn hosted:app --host 0.0.0.0 --port $PORT`. Set FRONTEND_ORIGIN to the exact production HTTPS origin from step 2, without a path. The API must run hosted:app. Never expose server:app, which serves a shared local SQLite library.
4. Check /health on the assigned Render domain for {"status":"ok"}. Set NEXT_PUBLIC_RADAR_API in Vercel's Production environment to the Render HTTPS origin without a path. Redeploy the frontend so this value is bundled. Do not put secrets in this public setting.
5. Open the production URL, check the demo and browser history, then import a synthetic numbered text PDF. Check reload, deletion and a second browser. Preview domains require a separately configured allowed origin.

## Data and limits

Hosted uploads go to Render for parsing. The parser has no library routes or database writes. Extracted records stay in browser local storage until deleted or site data is cleared. Do not upload confidential documents. Browser storage is limited. This is a workshop demo with no user accounts. Origin checks are not authentication. Before broader use add rate limiting and isolated PDF processing with resource limits.

## Local deployment check

After installing dependencies per README and installing Playwright Chromium, run the following in a disposable checkout. The first command replaces the local static export.

```sh
cd frontend
NEXT_PUBLIC_RADAR_API=http://127.0.0.1:8127 npm run build
npx playwright test --config=hosted.config.js
npm run build
```

The hosted test starts loopback servers on 8126 and 8127. The normal build restores same-origin SQLite mode for ./run.sh.
