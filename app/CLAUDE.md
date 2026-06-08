# Serpbear Knowledge Graph
- **Graph Report:** Before searching files with grep or glob, ALWAYS read `graphify-out/GRAPH_REPORT.md` to understand the project architecture, God Nodes, and community boundaries.
- **Querying:** For complex "how does this work" questions, use `bash graphify-out/graphify-maintenance.sh query "question"`.

# Project Patterns
- **API Routes:** Located in `pages/api/`.
- **Database:** Sequelize models in `database/models/`, migrations in `database/migrations/`.
- **UI:** Next.js components and pages.
