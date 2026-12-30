fly apps create jsxjp
fly deploy
fly scale show
fly scale count 1
fly machines list
fly machines destroy e784102dbe3508 --force
fly machines restart 32870134c02258 --force
fly ssh -a jsxjp console -C "sh -c 'for p in /proc/[0-9]*; do if grep -q node \$p/comm 2>/dev/null; then ls -l \$p/fd 2>/dev/null | awk \"{print \\\$11}\" | sed \"s/:\\[.*\\]/:[...]/\" | sort | uniq -c | sort -nr | head -n 20; fi; done'"
fly apps list
fly status -a jsxjp
fly certs add jsx.jp -a jsxjp
fly certs list -a jsxjp
fly certs show jsx.jp -a jsxjp
fly certs check jsx.jp -a jsxjp
