#!/bin/sh
# What failed, as annotations of the run: anyone reads those, a job's log only after signing in.
#   sh .github/annotate.sh <log of cargo test, or of a script that prints FAIL lines>
[ -f "$1" ] || exit 0
awk '
# An annotation is one line: %0A stands for a line end, so % is written %25.
{ sub(/\r$/, ""); gsub(/%/, "%25"); tail[NR % 20] = $0 }
/^---- .* stdout ----$/ { name[++n] = $2; on = 1; take = 0; next }
on && /panicked at/ { take = 8 }
take && (/^$/ || /^note:/) { take = 0; on = 0 }
take { why[n] = why[n] $0 "%0A"; if (!--take) on = 0 }
/^(FAIL|error)/ && ++bad <= 20 { said = said $0 "%0A" }
END {
    if (n) {
        for (i = 1; i <= n; i++) all = all name[i] "%0A"
        print "::error title=Failed tests::" all
        # GitHub keeps ten errors of a step.
        for (i = 1; i <= n && i <= 9; i++) { t = name[i]; gsub(/:/, "%3A", t); gsub(/,/, "%2C", t); print "::error title=" t "::" why[i] }
        exit
    }
    for (i = NR - 19; i <= NR; i++) if (i > 0) end = end tail[i % 20] "%0A"
    if (said) print "::error title=What failed::" said
    print "::error title=The end of the log::" end
}' "$1"
