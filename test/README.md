# Phone Party tests

Playwright scripts that run the TV page and several phones against a local relay that drops anything past 10 messages a second, like the real one.

Setup once: `mkdir /tmp/t && cd /tmp/t && npm i playwright aedes ws`, copy these files there, and point `ROOT`/paths at this repo. Run each with `node run.js` (needs Chrome at `/usr/bin/google-chrome`, ports 8000 and 9000 free). One at a time.
