#!/usr/bin/env bash
# The StudyFlow morning suite: parse every page, then drive real page loads of
# lesson.html and app.html in Chromium with api/generate mocked. Prints one
# line per check and a summary; exits 1 if anything failed.
#   bash .claude/skills/morning-check/scripts/run_all.sh [out-dir]
HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$HERE/../../../.." && pwd)"
OUT="${1:-/tmp/sf-morning}"
mkdir -p "$OUT"; cd "$OUT" || exit 2
PORT="${SF_PORT:-8765}"   # another checkout may hold 8765; it would test the wrong folder
if ! curl -s -o /dev/null "http://localhost:$PORT/lesson.html"; then
  (cd "$REPO" && python3 -m http.server $PORT >"$OUT/server.log" 2>&1 &)
  for i in 1 2 3 4 5 6 7 8 9 10; do curl -s -o /dev/null "http://localhost:$PORT/lesson.html" && break; sleep 1; done
fi
export SF_BASE="http://localhost:$PORT/"
FAILS=0; SUMMARY=""
note() { SUMMARY="$SUMMARY
$1"; echo "$1"; }
check() {  # name, pass-pattern, command...
  local name="$1" pass="$2"; shift 2
  local log="$OUT/$name.log"
  # SF_JOBS=4 runs four checks at a time (about 7 minutes, not 30): the first
  # pass over the list only writes each command down, the second reads its log.
  if [ "${QUEUE:-}" = "1" ]; then rm -f "$log"; printf '%q ' timeout 300 "$@" >"$OUT/jobs/$name.sh"; printf '>%q 2>&1\n' "$log" >>"$OUT/jobs/$name.sh"; return; fi
  if [ "${QUEUE:-}" != "done" ]; then timeout 300 "$@" >"$log" 2>&1; fi
  if grep -qE "FAIL|pageerror|TypeError|ReferenceError|SyntaxError|ERR_CONNECTION|card not found|no walkthrough" "$log" || ! grep -qE "$pass" "$log"; then
    FAILS=$((FAILS+1)); note "FAIL  $name   (see $log)"; grep -E "FAIL|Error|not found" "$log" | head -5 | sed 's/^/        /'
  else note "ok    $name"; fi
}
# 1. Every script block parses (login.html's module script is checked as a module).
node "$HERE/parsecheck.js" "$REPO/lesson.html" "$REPO/app.html" "$REPO/dashboard.html" "$REPO/index.html" >"$OUT/parse.log" 2>&1
python3 - "$REPO" "$OUT" <<'PY'
import re,sys,os
repo,out=sys.argv[1],sys.argv[2]
for f in os.listdir(repo):
    if not f.endswith('.html') or f in ('lesson.html','app.html','dashboard.html','index.html'): continue
    s=open(os.path.join(repo,f),encoding='utf8').read()
    for i,m in enumerate(re.finditer(r'<script([^>]*)>([\s\S]*?)</script>',s)):
        if 'src=' in m.group(1): continue
        ext='mjs' if 'module' in m.group(1) else 'js'
        open(os.path.join(out,'blk_%s_%d.%s'%(f,i,ext)),'w').write(m.group(2))
PY
for b in "$OUT"/blk_*; do node --check "$b" >>"$OUT/parse.log" 2>&1 && echo "$(basename "$b") OK" >>"$OUT/parse.log" || echo "$(basename "$b") FAIL" >>"$OUT/parse.log"; done
node --check "$REPO/sf-draw.js" >>"$OUT/parse.log" 2>&1 && echo "sf-draw.js OK" >>"$OUT/parse.log" || echo "sf-draw.js FAIL" >>"$OUT/parse.log"
node --check "$REPO/sf-qcheck.js" >>"$OUT/parse.log" 2>&1 && echo "sf-qcheck.js OK" >>"$OUT/parse.log" || echo "sf-qcheck.js FAIL" >>"$OUT/parse.log"
node --check "$REPO/sf-bites.js" >>"$OUT/parse.log" 2>&1 && echo "sf-bites.js OK" >>"$OUT/parse.log" || echo "sf-bites.js FAIL" >>"$OUT/parse.log"
node --check "$REPO/sf-topics.js" >>"$OUT/parse.log" 2>&1 && echo "sf-topics.js OK" >>"$OUT/parse.log" || echo "sf-topics.js FAIL" >>"$OUT/parse.log"
node --check "$REPO/sf-illustrate.js" >>"$OUT/parse.log" 2>&1 && echo "sf-illustrate.js OK" >>"$OUT/parse.log" || echo "sf-illustrate.js FAIL" >>"$OUT/parse.log"
node --check "$REPO/sf-library.js" >>"$OUT/parse.log" 2>&1 && echo "sf-library.js OK" >>"$OUT/parse.log" || echo "sf-library.js FAIL" >>"$OUT/parse.log"
node --check "$REPO/sf-render.js" >>"$OUT/parse.log" 2>&1 && echo "sf-render.js OK" >>"$OUT/parse.log" || echo "sf-render.js FAIL" >>"$OUT/parse.log"
for a in "$REPO"/api/*.js; do node --check "$a" >>"$OUT/parse.log" 2>&1 || echo "$(basename "$a") FAIL" >>"$OUT/parse.log"; done
if grep -q FAIL "$OUT/parse.log"; then FAILS=$((FAILS+1)); note "FAIL  parse"; grep FAIL "$OUT/parse.log" | sed 's/^/        /'; else note "ok    parse (every page, sf-draw.js, sf-topics.js, api/*.js)"; fi
# 2. Behaviour, on real page loads.
behaviour() {
check edges        "ALL EDGE CASES PASS"   node "$HERE/test_edges.js"
check walk         "WALK CLEAN"            node "$HERE/test_walk.js"
check captions     "CAPTIONS OK"           node "$HERE/test_caption.js"
check no_cut       "NO CUT OK"             node "$HERE/test_no_cut.js"
check recall       "no page errors"        node "$HERE/test_recall.js"
check moment       "no page errors"        node "$HERE/test_moment.js"
check on_the_spot  "ON-THE-SPOT OK"        node "$HERE/test_ontheSpot.js"
check predraw      "PREDRAW OK"            node "$HERE/test_predraw.js"
check auto_cap     "no page errors"        node "$HERE/test_cap.js"
check app_predraw  "APP PREDRAW OK"        node "$HERE/test_appdraw.js"
check buildscreen   "BUILD SCREEN OK"      node "$HERE/test_buildscreen.js"
check split_day     "SPLIT DAY OK"          node "$HERE/test_split_day.js"
check forgiving_fill "FORGIVING FILL OK"    node "$HERE/test_forgiving_fill.js"
check zoom          "ZOOM OK"              node "$HERE/test_zoom.js"
check translate     "TRANSLATE OK"         node "$HERE/test_translate.js"
check circles       "CIRCLES OK"           node "$HERE/test_circles.js"
check walk_label   "no page errors"        node "$HERE/walk_pic.js" label wl
check walk_picture "no page errors"        node "$HERE/walk_pic.js" veins wv
check walk_model   "no page errors"        node "$HERE/walk_model.js"
check board_sizes  "no page errors"        node "$HERE/board_sizes2.js"
check slide        "no errors"             node "$HERE/slide_check.js"
check review_change "REVIEW CHANGE OK"     node "$HERE/test_review_change.js"
check lint         "LINT OK"               node "$HERE/test_lint.js"
check review_queue "REVIEW QUEUE OK"       node "$HERE/test_review.js"
check review_return "REVIEW RETURN OK"    node "$HERE/test_review_return.js"
check math_day "MATH DAY OK"            node "$HERE/test_math_day.js"
check versions "VERSIONS OK"            node "$HERE/test_versions.js"
check teacher_method "TEACHER METHOD OK" node "$HERE/test_teacher_method.js"
check teacher_way "TEACHER WAY OK"      node "$HERE/test_teacher_way.js"
check focus_understanding "FOCUS UNDERSTANDING OK" node "$HERE/test_focus_understanding.js"
check teacher_way_page "TEACHER WAY PAGE OK" node "$HERE/test_teacher_way_page.js"
check shapes "SHAPES OK"                 node "$HERE/test_shapes.js"
check dark_graded "DARK GRADED OK"       node "$HERE/test_dark_graded.js"
check errorspot "ERRORSPOT OK"           node "$HERE/test_errorspot.js"
check focus_edits "FOCUS EDITS OK" node "$HERE/test_focus_edits.js"
check reading_run "READING RUN OK"      node "$HERE/test_reading_run.js"
check data         "DATA OK"               node "$HERE/test_data.js"
check data_page    "DATA PAGE OK"          node "$HERE/test_data_page.js"
check findit       "FINDIT OK"             node "$HERE/test_findit.js"
check findit_touch "FINDIT TOUCH OK"       node "$HERE/test_findit_touch.js"
check mix          "MIX OK"                node "$HERE/test_mix.js"
check detect       "DETECT OK"             node "$HERE/check_detect.js"
check school_net "SCHOOL NET OK"          node "$HERE/test_school_net.js"
check topic_only "TOPIC ONLY OK"          node "$HERE/test_topic_only.js"
check visuals      "VISUALS OK"            node "$HERE/test_visuals.js"
check eqcard       "EQCARD OK"             node "$HERE/test_eqcard.js"
check deck         "DECK OK"               node "$HERE/test_deck.js"
check watch_out    "WATCH OUT OK"          node "$HERE/test_watch_out.js"
check chat         "CHAT OK"               node "$HERE/test_chat.js"
check buttons      "BUTTONS OK"            node "$HERE/test_buttons.js"
check buttons_lesson "BUTTONS LESSON OK"     node "$HERE/test_buttons_lesson.js"
# Paid plans and sign-in, enforced on the server: the api files with Firebase/Stripe stood in, then the pages.
check account      "ACCOUNT OK"            node "$HERE/test_account.js"
check language     "LANGUAGE OK"           node "$HERE/test_language.js"
check languages    "LANGUAGES OK"          node "$HERE/test_languages.js"
check history      "HISTORY OK"            node "$HERE/test_history.js"
check newtypes     "NEWTYPES OK"           node "$HERE/test_newtypes.js"
check fair_two     "FAIRTWO OK"            node "$HERE/test_fair_two.js"
check ripple_words "RIPWORDS OK"           node "$HERE/test_ripple_words.js"
check grid_steps   "GRIDSTEPS OK"          node "$HERE/test_grid_steps.js"
check eq_moves     "EQ MOVES OK"           node "$HERE/test_eq_moves.js"
check eq_real      "EQ REAL OK"            node "$HERE/test_eq_real.js"
check eq_ratio_rule "EQ RATIO RULE OK"      node "$HERE/test_eq_ratio_rule.js"
check eq_shade_units "EQ SHADE UNITS OK"     node "$HERE/test_eq_shade_units.js"
check eq_split_pyth "EQ SPLIT PYTH OK"     node "$HERE/test_eq_split_pyth.js"
check eq_interest_avg "EQ INTEREST AVG OK"  node "$HERE/test_eq_interest_avg.js"
check eq_angles_even "EQ ANGLES EVEN OK"  node "$HERE/test_eq_angles_even.js"
check eq_best_box "EQ BEST BOX OK"  node "$HERE/test_eq_best_box.js"
check eq_circle_change "EQ CIRCLE CHANGE OK"  node "$HERE/test_eq_circle_change.js"
check eq_twice_slope "EQ TWICE SLOPE OK"  node "$HERE/test_eq_twice_slope.js"
check eq_grow_cover_chance "EQ GROW COVER CHANCE OK"  node "$HERE/test_eq_grow_cover_chance.js"
check eq_plan_sci "EQ PLAN SCI OK"  node "$HERE/test_eq_plan_sci.js"
check eq_sides_cans "EQ SIDES CANS OK"  node "$HERE/test_eq_sides_cans.js"
check eq_net_prop "EQ NET PROP OK"  node "$HERE/test_eq_net_prop.js"
check eq_receipts_fits "EQ RECEIPTS FITS OK"  node "$HERE/test_eq_receipts_fits.js"
check eq_shadow_draw "EQ SHADOW DRAW OK"  node "$HERE/test_eq_shadow_draw.js"
check eq_order_wrap "EQ ORDER WRAP OK"  node "$HERE/test_eq_order_wrap.js"
check eq_bar_trig "EQ BAR TRIG OK"  node "$HERE/test_eq_bar_trig.js"
check eq_root_packs "EQ ROOT PACKS OK"  node "$HERE/test_eq_root_packs.js"
check eq_leap_cut "EQ LEAP CUT OK"  node "$HERE/test_eq_leap_cut.js"
check eq_swap_part "EQ SWAP PART OK"  node "$HERE/test_eq_swap_part.js"
check eq_area_round "EQ AREA ROUND OK"  node "$HERE/test_eq_area_round.js"
check eq_bill_unfold "EQ BILL UNFOLD OK" node "$HERE/test_eq_bill_unfold.js"
check eq_limit_cuts "EQ LIMIT CUTS OK"    node "$HERE/test_eq_limit_cuts.js"
check expr_grade  "EXPR GRADE OK"        node "$HERE/test_expr_grade.js"
check math_titles "MATH TITLES OK"  node "$HERE/test_math_titles.js"
check math_families "MATH FAMILIES OK"  node "$HERE/test_math_families.js"
check sm2_maths "SM2 MATHS OK"  node "$HERE/test_sm2_maths.js"
check errorfix "ERROR FIX OK" node "$HERE/test_errorfix.js"
check space_key "SPACE KEY OK"  node "$HERE/test_space_key.js"
check draw_on      "DRAWON OK"             node "$HERE/test_drawon.js"
check icons        "ICONS OK"              node "$HERE/test_icons.js"
check render       "RENDER OK"             node "$HERE/test_render.js"
check library      "LIBRARY OK"            node "$HERE/test_library.js"
check webart_api   "WEBART API OK"         node "$HERE/test_webart_api.js"
check webart       "WEBART OK"             node "$HERE/test_webart.js"
# The subtopic skill: its rules exhaustively in Node, then the plan builder and the top-up on real pages.
check topics_rules "TOPICS OK"             node "$REPO/.claude/skills/subtopics/scripts/check_topics.js"
check topics_page  "TOPICS PAGE OK"        node "$HERE/test_topics.js"
# End to end: the plan builder makes history and Spanish plans three ways (the
# map composes, the map names a premade shape, the map fails) and the lesson
# page runs every day - the history and language cards must reach a session.
check e2e_cards    "E2E CARDS OK"          node "$HERE/test_e2e_cards.js"
# Lessons in bites (sf-bites.js): the rules, the lesson page, the plan builder, the reading language.
check bites        "BITES OK"              node "$HERE/test_bites.js"
check bites_page   "BITES PAGE OK"         env BITES_PART=rest node "$HERE/test_bites_page.js"
check bites_390    "BITES PAGE OK"         env BITES_PART=390 node "$HERE/test_bites_page.js"
check bites_320    "BITES PAGE OK"         env BITES_PART=320 node "$HERE/test_bites_page.js"
# Real photos for a lesson's steps (api/photos.js): the server's rules, then the page.
check photos_api   "PHOTOS API OK"         node "$HERE/test_photos_api.js"
check photos_page  "PHOTOS PAGE OK"        node "$HERE/test_photos_page.js"
check bites_build  "BITES BUILD OK"        node "$HERE/test_bites_build.js"
check qcheck       "QCHECK OK"             node "$HERE/test_qcheck.js"
check reads_in     "READS IN OK"           node "$HERE/test_reads_in.js"
}
if [ "${SF_JOBS:-1}" -gt 1 ]; then
  rm -rf "$OUT/jobs"; mkdir -p "$OUT/jobs"
  QUEUE=1 behaviour
  ls "$OUT/jobs"/*.sh | xargs -P "$SF_JOBS" -n 1 bash
  QUEUE=done behaviour
else behaviour; fi
# 3. The picture budget: at most 30% of question cards, never the same picture twice.
FX="$HERE/bigday" timeout 300 node "$HERE/census.js" 0 >"$OUT/census.log" 2>&1
PCT=$(grep -oE "\(([0-9]+)%\)" "$OUT/census.log" | tr -dc 0-9); REP=$(grep -oE "repeated pictures: [0-9]+" "$OUT/census.log" | tr -dc 0-9)
if [ -n "$PCT" ] && [ "$PCT" -le 30 ] && [ "$REP" = "0" ] && grep -q "no page errors" "$OUT/census.log"; then note "ok    picture budget ($PCT% of cards, 0 repeats)"; else FAILS=$((FAILS+1)); note "FAIL  picture budget (pct=$PCT repeats=$REP, see $OUT/census.log)"; fi
# 4. Every diagram renders exactly as the audited baseline.
timeout 300 node "$HERE/dg_regress.js" "$OUT/diagrams.json" >"$OUT/diagrams.log" 2>&1
if cmp -s "$HERE/diagram_baseline.json" "$OUT/diagrams.json"; then note "ok    diagram regression (identical to baseline)"; else FAILS=$((FAILS+1)); note "FAIL  diagram regression: output differs from diagram_baseline.json (diff it; update the baseline only for an intended, looked-at change)"; fi
echo; echo "=== $FAILS failed. Logs and screenshots in $OUT ==="
[ "$FAILS" -eq 0 ]
