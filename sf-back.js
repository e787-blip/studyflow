/* What the Back button (or a phone's edge swipe) does while something is open
   or unsaved. Without this, Back with the tutor open, or in the middle of a
   lesson or a plan being built, threw the whole page away without asking.

   SFBack.open(name, onBack)  one history entry; Back calls onBack instead of
                              leaving. Return false from onBack to stay.
   SFBack.closed(name)        it was closed some other way: take the entry out.

   Chrome ignores history entries added without a tap or key press, so call
   open() from one. */
(function (w) {
  'use strict';
  var stack = [], dropping = null, skip = 0;

  function find(name) {
    for (var i = stack.length - 1; i >= 0; i--) if (stack[i].name === name) return i;
    return -1;
  }
  function push() {
    try { w.history.pushState({ sfBack: true }, '', w.location.href); } catch (e) { /* no history */ }
  }
  function open(name, onBack) {
    if (find(name) > -1) return;
    stack.push({ name: name, onBack: onBack });
    /* One thing closed and another opened in the same tap: reuse its entry. */
    if (dropping) { clearTimeout(dropping); dropping = null; }
    else push();
  }
  function closed(name) {
    var i = find(name);
    if (i < 0) return;
    stack.splice(i, 1);
    if (dropping) return;
    dropping = setTimeout(function () {
      dropping = null;
      if (w.history.state && w.history.state.sfBack) { skip++; w.history.back(); }
    }, 0);
  }
  w.addEventListener('popstate', function () {
    if (skip) { skip--; return; }
    var top = stack.pop();
    if (!top) return;
    if (top.onBack() === false) { stack.push(top); push(); }
  });

  w.SFBack = { open: open, closed: closed };
})(window);
