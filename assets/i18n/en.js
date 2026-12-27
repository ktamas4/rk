(function(){
  "use strict";
  window.generateStoryEN = function(opts){
    opts = opts || {};
    var names = opts.names || ["You", "Your sweetheart"];
    var n1 = names[0] || "You";
    var n2 = names[1] || "Your sweetheart";
    var location = opts.location || "bedroom";
    var pair = opts.rolePairId;
    var words = opts.words || [];
    var roleLine = pair && pair.a
      ? (n1 + " plays the " + pair.a + (pair.b ? ", and " + n2 + " plays the " + pair.b : "") + ".")
      : (n1 + " and " + n2 + " stay themselves, only closer.");
    var wordLine = words.length
      ? ("Chosen sparks: " + words.join(", ") + ".")
      : "The chosen cards set a slow, romantic pace.";
    return {
      title: n1 + " & " + n2 + " — " + location,
      sig: [location, pair && pair.a, words.join("|")].join("::"),
      secs: [
        {
          h: "The scene",
          html: "<p>" + roleLine + " The room is the " + location + ". " + wordLine +
            " Keep the lights low, speak softly, and check in with each other before every new step.</p>" +
            "<div class=\"behavior-box\"><div class=\"bh\">How each of you shows up</div>" +
            "<div class=\"behavior-row\"><span class=\"who\">" + n1 + "</span> leads with patience and a smile.</div>" +
            "<div class=\"behavior-row\"><span class=\"who\">" + n2 + "</span> answers with curiosity and warmth.</div></div>" +
            "<div class=\"opening-dialogue\"><div class=\"dh\">Opening line</div>" +
            "<p>“Stay close. We have all evening.”</p></div>"
        },
        {
          h: "Where it goes",
          html: "<p>The game only offers a mood. Continue with kisses, a slow dance, or a quiet massage — and skip anything that does not feel right, no explanation needed.</p>"
        }
      ]
    };
  };
})();
