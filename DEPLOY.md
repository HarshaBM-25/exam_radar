# Vercel deployment

Use the [Exam Radar repository](https://github.com/HarshaBM-25/exam_radar) on main. The only deployment is the static site in frontend/.

For an existing project, confirm **Root Directory** is `frontend`. A Git integration with auto-deploy enabled builds each push to main. The old API environment variable is ignored and can be deleted.

For a new project, import the repository on Vercel and select **Other** as the framework preset. Use Node 22.13+ or 24. The checked-in [configuration](frontend/vercel.json) runs `npm ci`, builds with `npm run build`, and publishes `out`. No environment variables or API keys are required.

## Smoke test

Open the production URL. Try the demo, then upload a selectable-text PDF with a numbered question. Check its marks, reload, and open My subjects. The file is processed in the browser. Only extracted records are kept in that browser on that origin. Clearing site data removes them. A preview domain has separate storage.

For a local check, run `./run.sh` at the repository root. To rebuild after changes run `npm run build` inside frontend/.
