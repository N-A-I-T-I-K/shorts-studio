# Merge Log
step 0: done - backed up A, B, and C (with .git) to D:\backup\A, B, C
step 1: done - copied B to D:\shorts-factory, committed base state if dirty, created branch master-merge
step 2: done - copied 4 newer files from A (.gitignore, public\whoosh.mp3, render.bat, tools\voice_test.py)
step 3: done - copied C into channels\machine (excluding .git, node_modules, out, build, .cache, ref)
step 4: done - added .github\workflows\render-machine.yml (swangle, concurrency 2, test frames 0-60, 2x neighbor upscale)
step 5: done - created sandbox branch from master-merge and stayed on master-merge
step 6: done - added MASTER.md and appended Channels section to AGENTS.md
step 7: done - root npm install=0 lint=1; channels/machine npm install=0 lint=0
step 8: done - verified clean git status on master-merge
