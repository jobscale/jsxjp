fly apps create jsxjp
fly deploy
fly scale show
fly scale count 1
fly machines list
fly machines destroy e784102dbe3508 --force
fly machines restart 32870134c02258 --force
fly ssh -a jsxjp console -C "sh -s" < checkFd.sh
fly apps list
fly status -a jsxjp
fly certs add jsx.jp -a jsxjp
fly certs list -a jsxjp
fly certs show jsx.jp -a jsxjp
fly certs check jsx.jp -a jsxjp
