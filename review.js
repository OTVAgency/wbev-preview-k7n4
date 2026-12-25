"use strict";

const byId = (id) => document.getElementById(id);
const decisions = ["Approve", "Reject", "Request changes"];
const mailtoLimit = 1800;
let downloadUrl;
let uploadFolderUrl = "";
let decemberIntro = "";
const januaryIntro = "Hi Rich! Please review the January drafts and share any changes or photos. You can send all your feedback at once.";

function setUploadLinks(url) {
  uploadFolderUrl = url;
  for (const id of ["upload-cta", "upload-cta-january"]) {
    const link = document.getElementById(id);
    if (link) {
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
  }
}

function showTab(name) {
  const isJanuary = name === "january";
  byId("tab-december").setAttribute("aria-selected", String(!isJanuary));
  byId("tab-january").setAttribute("aria-selected", String(isJanuary));
  byId("panel-december").hidden = isJanuary;
  byId("panel-january").hidden = !isJanuary;
  document.querySelector(".progress-row").classList.toggle("january-view", isJanuary);
  document.body.classList.toggle("january-view", isJanuary);
  byId("subtitle").textContent = isJanuary ? "January 2027 game plan" : "December 2026";
  if (decemberIntro) byId("intro").textContent = isJanuary ? januaryIntro : decemberIntro;
  const hint = byId("upload-hint");
  if (hint) {
    hint.textContent = isJanuary
      ? "Name each file with the date it belongs to, like 2027-01-05, so we can match it to that day."
      : "Name each file with the date it belongs to, like 2026-12-05, so we can match it to that day.";
  }
  const hash = isJanuary ? "#january" : "#december";
  if (location.hash !== hash) history.replaceState(null, "", hash);
}

function renderJanuary(plan) {
  // January v1 is owner planning only; December feedback mappings stay unchanged.
  plan = {"title":"January 2027 draft","lead":"Warm store moments, Monday product comparisons and two downtown history features. This is a proposed cadence for review.","needFromYou":["Three distinct pairs of currently stocked products.","Fresh interior, exterior, window and team photos, with permission for identifiable people.","January hours or closures and any verified events you want included."],"rhythm":["Review the dated concepts and captions below with Cory.","Upload new photos or graphics for the dates that need them.","Review the finished graphics before posts are scheduled."],"januaryNote":"Draft v1 • November 29, 2026. Use the same decision controls on every draft. January decisions and notes are included in General Feedback when you submit the review form. No release approval recorded."};
  byId("plan-heading").textContent = plan.title;
  byId("plan-lead").textContent = plan.lead;
  const need = byId("plan-need");
  need.replaceChildren();
  for (const item of plan.needFromYou) {
    const li = document.createElement("li");
    li.textContent = item;
    need.append(li);
  }
  const rhythm = byId("plan-rhythm");
  rhythm.replaceChildren();
  for (const item of plan.rhythm) {
    const li = document.createElement("li");
    li.textContent = item;
    rhythm.append(li);
  }
  byId("plan-note").textContent = plan.januaryNote;
}



const jotformUrl = "https://form.jotform.com/263308298774066";
const jotformFields = {
  "2026-12-02": { decision: "q15_radio13", notes: "q16_textarea14" },
  "2026-12-04": { decision: "q19_radio17", notes: "q20_textarea18" },
  "2026-12-05": { decision: "q23_radio21", notes: "q24_textarea22" },
  "2026-12-07": { decision: "q27_radio25", notes: "q28_textarea26" },
  "2026-12-09": { decision: "q31_radio29", notes: "q32_textarea30" },
  "2026-12-10": { decision: "q35_radio33", notes: "q36_textarea34" },
  "2026-12-11": { decision: "q39_radio37", notes: "q40_textarea38" },
  "2026-12-14": { decision: "q43_radio41", notes: "q44_textarea42" },
  "2026-12-16": { decision: "q47_radio45", notes: "q48_textarea46" },
  "2026-12-18": { decision: "q51_radio49", notes: "q52_textarea50" },
  "2026-12-21": { decision: "q55_radio53", notes: "q56_textarea54" },
  "2026-12-23": { decision: "q59_radio57", notes: "q60_textarea58" },
  "2026-12-24": { decision: "q63_radio61", notes: "q64_textarea62" },
  "2026-12-25": { decision: "q67_radio65", notes: "q68_textarea66" },
  "2026-12-28": { decision: "q71_radio69", notes: "q72_textarea70" },
  "2026-12-30": { decision: "q75_radio73", notes: "q76_textarea74" },
  "2026-12-31": { decision: "q79_radio77", notes: "q80_textarea78" }
};

function jotformPrefillUrl(reviews) {
  const params = new URLSearchParams();
  const summary = [];
  for (const review of reviews) {
    const choice = review.decision();
    if (!choice) continue;
    const fields = review.post.id === "cm-2026-12-23-gift-card" ? undefined : (jotformFields[review.post.id] || jotformFields[review.post.date]);
    const note = review.notes.value.trim();
    const line = review.post.date + " " + review.post.id + " " + review.post.title + ": " + choice + (note ? " (" + note + ")" : "");
    summary.push(line);
    if (!fields) continue;
    params.set(fields.decision, choice);
    if (note) params.set(fields.notes, note);
  }
  const events = byId("events")?.value.trim();
  const general = [summary.length ? "From the review page:\n" + summary.join("\n") : "", events ? "Upcoming downtown events: " + events : ""]
    .filter(Boolean)
    .join("\n\n");
  if (general) params.set("q85_textarea83", general);
  const name = byId("name")?.value.trim();
  if (name) {
    const parts = name.split(/\s+/);
    params.set("q3_fullname1[first]", parts[0]);
    if (parts.length > 1) params.set("q3_fullname1[last]", parts.slice(1).join(" "));
  }
  const contact = byId("contact")?.value.trim();
  if (contact && contact.includes("@")) params.set("q4_email2", contact);
  // Jotform decodes percent-escaped spaces but preserves plus signs.
  const query = params.toString().replace(/\+/g, "%20");
  return query ? jotformUrl + "?" + query : jotformUrl;
}

function applyJotformPrefill(reviews, reloadFrame) {
  const url = jotformPrefillUrl(reviews);
  const link = byId("jotform-external");
  if (link) link.href = url;
  if (reloadFrame) {
    const frame = byId("jotform-embed");
    if (frame) frame.src = url;
  }
  return url;
}

function renderPost(post) {
  const card = byId("post-template").content.firstElementChild.cloneNode(true);
  card.id = post.id;
  const heading = card.querySelector("h3");
  heading.id = post.id + "-title";
  heading.textContent = post.title;
  card.setAttribute("aria-labelledby", heading.id);
  const date = card.querySelector("time");
  date.dateTime = post.date;
  date.textContent = post.dateLabel;
  card.querySelector(".metadata").textContent = [post.type, post.platform, post.series].filter(Boolean).join(" · ");

  const preview = card.querySelector(".preview");
  const image = preview.querySelector("img");
  const imageMat = preview.querySelector(".image-mat");
  const description = preview.querySelector("figcaption");
  function showMissingImage(label, note) {
    imageMat.hidden = true;
    preview.classList.add("missing");
    const title = document.createElement("strong");
    title.textContent = label;
    description.replaceChildren(title, note);
  }
  if (post.published) {
    showMissingImage("Published Story", post.imageNote);
  } else if (post.video) {
    const video = document.createElement("video");
    video.controls = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.src = post.video;
    video.poster = post.poster || "open-sign-story-v2-poster.jpg";
    video.setAttribute("aria-label", post.title + " video preview");
    video.style.cssText = "display:block;width:100%;max-height:640px;object-fit:contain;background:#181411";
    image.replaceWith(video);
    description.textContent = post.imageNote;
  } else if (post.image) {
    image.alt = post.title + (post.graphicNeeded ? " draft mockup" : " visual preview");
    image.addEventListener("error", () => showMissingImage("Preview unavailable", post.imageNote));
    image.src = post.image;
    description.textContent = post.imageNote.replace(/^Graphic needed\.\s*/, "");
  } else {
    showMissingImage(post.previewLabel || "Needs graphic", "");
  }

  card.querySelector(".caption").textContent = post.caption;
  for (const source of post.sources || []) {
    const link = document.createElement("a");
    link.href = source.url;
    link.textContent = source.label;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    const line = document.createElement("p");
    line.append(link);
    card.querySelector(".post-content").append(line);
  }
  if (post.existing) {
    const calendarNote = card.querySelector(".calendar-note");
    calendarNote.textContent = post.existingNote;
    calendarNote.hidden = false;
  }
  if (post.placeholders.length) {
    const confirm = card.querySelector(".confirm");
    for (const placeholder of post.placeholders) {
      const item = document.createElement("li");
      item.textContent = placeholder;
      confirm.querySelector("ul").append(item);
    }
    confirm.hidden = false;
  }

  const dayUpload = card.querySelector(".day-upload-link");
  if (dayUpload) {
    dayUpload.href = uploadFolderUrl;
    card.querySelector(".day-upload-note").textContent =
      "Name the file with this date, " + post.date + ", so we can match it to this day.";
  }

  if (post.published) {
    card.querySelector("fieldset").remove();
    card.querySelector(".notes-label").remove();
    card.querySelector(".graphic-label").remove();
    return { post, card };
  }
  return bindReviewControls(post, card);
}

// One decision/notes template shared by every month.
function bindReviewControls(post, card) {
  const choices = card.querySelector(".choices");
  const error = card.querySelector(".error");
  error.id = post.id + "-error";
  const notesLabel = card.querySelector(".notes-label span");
  const notes = card.querySelector(".notes");
  notes.setAttribute("aria-describedby", error.id);
  const radios = decisions.map((decision) => {
    const label = document.createElement("label");
    label.className = "choice";
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = post.id;
    radio.value = decision;
    radio.required = true;
    radio.setAttribute("aria-describedby", error.id);
    const text = document.createElement("span");
    text.textContent = decision;
    label.append(radio, text);
    choices.append(label);
    return radio;
  });
  const graphic = card.querySelector(".graphic");
  if (post.graphicNeeded) {
    graphic.value = post.imageNote;
    graphic.closest("label").hidden = false;
  }
  const review = {
    post, card, radios, error, notes, graphic,
    decision: () => radios.find((radio) => radio.checked)?.value
  };
  const notesWrap = card.querySelector(".notes-label");
  function syncNotes() {
    const needsNotes = review.decision() === "Request changes";
    notes.required = needsNotes;
    notesLabel.textContent = needsNotes ? "What should change?" : "Notes (optional)";
    if (notesWrap) notesWrap.hidden = !needsNotes;
  }
  choices.addEventListener("change", () => {
    syncNotes();
    clearError(review);
  });
  notes.addEventListener("input", () => {
    if (notes.value.trim()) clearError(review);
  });
  return review;
}

function clearError({ error, radios, notes }) {
  error.hidden = true;
  error.textContent = "";
  for (const input of [...radios, notes]) input.removeAttribute("aria-invalid");
}

function validate(reviews) {
  for (const review of reviews) {
    clearError(review);
    const { card, decision, radios, notes, error } = review;
    const selection = decision();
    if (selection && (selection !== "Request changes" || notes.value.trim())) continue;

    error.hidden = false;
    error.textContent = selection ? "Add a note describing the changes for this draft." :
      "Choose Approve, Reject, or Request changes for this draft.";
    const input = selection ? notes : radios[0];
    input.setAttribute("aria-invalid", "true");
    input.focus();
    showTab("december");
    // Keep the focused control visible below the sticky progress bar.
    const barHeight = document.querySelector(".review-bar").offsetHeight;
    if (input.getBoundingClientRect().top < barHeight + 12) {
      input.scrollIntoView({ block: "center" });
    }
    return false;
  }
  return true;
}

function makeSummary(reviews) {
  const header = [
    "Collins Market post review",
    "Name: " + (byId("name").value.trim() || "Not provided"),
    "Email or phone: " + (byId("contact").value.trim() || "Not provided"),
    "Upcoming downtown events: " + (byId("events").value.trim() || "None provided")
  ];
  const entries = reviews.map(({ post, decision, notes, graphic }) => {
    const lines = [post.dateLabel + ", " + post.date.slice(0, 4) + " | " + post.title, "Decision: " + decision()];
    if (notes.value.trim()) lines.push("Notes: " + notes.value.trim());
    if (post.graphicNeeded && graphic.value.trim()) lines.push("Graphic request: " + graphic.value.trim());
    return lines.join("\n");
  });
  return [header.join("\n"), ...entries].join("\n\n") + "\n";
}

function showSummary(summary, email) {
  const prefix = "mailto:" + email + "?subject=" + encodeURIComponent("Collins Market post review") + "&body=";
  const fullDraft = prefix + encodeURIComponent(summary.replaceAll("\n", "\r\n"));
  const emailDraft = byId("email-draft");
  emailDraft.href = fullDraft.length <= mailtoLimit ? fullDraft : prefix + encodeURIComponent(
    "Hi Cory,\r\n\r\nThe full Collins Market review summary is in my clipboard or downloaded text file. I'll paste it here or attach the file before sending."
  );

  if (downloadUrl) URL.revokeObjectURL(downloadUrl);
  downloadUrl = URL.createObjectURL(new Blob([summary], { type: "text/plain;charset=utf-8" }));
  byId("download").href = downloadUrl;
  byId("summary").value = summary;
  byId("result").hidden = false;
  byId("result-heading").focus();

  const delivery = byId("delivery");
  const emailStatus = "Your review has not been sent. Use Open email draft, then paste the full summary or attach the downloaded file and send it to Cory.";
  const fallback = " You can select the full text below or download it.";
  delivery.textContent = emailStatus + fallback;
  // Start the copy and launch the draft during the original submit gesture.
  navigator.clipboard?.writeText(summary).then(() => {
    delivery.textContent = emailStatus + " The full summary was copied to your clipboard.";
  }).catch(() => {
    delivery.textContent = emailStatus + fallback;
  });
  // Let the reviewer explicitly open and send the email draft.
}

async function init() {
  const response = await fetch("posts.json");
  if (!response.ok) throw new Error("Drafts could not load.");
  const data = await response.json();
  setUploadLinks(data.uploadFolderUrl || "https://drive.google.com/drive/folders/1pee6Y9PLt5tljyG3tBmyKYfPK9kufFVV");
  renderJanuary(data.january);

  const lineup = [["2026-11-27","A Wharf with no water","Story","Downtown Fact Friday","Why does Staunton have a Wharf with no waterfront?\n\nThe name comes from its history as a shipping point, not a waterfront. A little downtown history from Collins Market.","Vertical Story in production. Source: https://www.dhr.virginia.gov/historic-registers/132-0014/"],["2026-11-28","Small Business Saturday","Post","Holiday","Small Business Saturday is a good day to explore downtown. Make Collins Market part of your stroll.","Warm storefront image; no unconfirmed discounts or hours.","assets/nov-19-review-r5.jpg"],["2026-11-30","Christmas parade reminder (morning Story)","Story","Downtown event","Downtown Staunton's Christmas Parade starts at 7 p.m. tonight. See you downtown for Winter Magic!","Morning Story draft for review. Existing Collins parade graphic; no date on the artwork.","assets/parade-graphic-2024.jpg"],["2026-11-30","Christmas parade reminder","Post","Downtown event","Downtown Staunton's Christmas Parade starts at 7 p.m. tonight. See you downtown for Winter Magic!","Keep the 2025 archive photo label. No This or That on November 30. This or That starts back Monday, December 7 (Calypso).","assets/nov-20-review-r5.jpg"],["2026-12-02","Storefront welcome","Story","Store","A little stop on your downtown stroll. What brings you into Collins Market today?","Use approved storefront Story.","assets/IMG_2063.jpg"],["2026-12-04","Hotel 24 South: Since 1924","Reel","Downtown Fact Friday","Imagine checking in here in 1924.\n\nWhat would you ask a hotel guest from back then? A little downtown history from Collins Market.","Confirm photo permission; final Reel needed. Hotel not yet featured.","assets/nov-14-branding-r4.jpg"],["2026-12-05","Downtown feature: Story share","Story","Downtown","Missed yesterday's Downtown Fact Friday? Take a look at Hotel 24 South through a little local history.","Reshare the approved hotel feature."],["2026-12-07","This or That: Calypso flavors","Post","Monday This or That","Paradise Punch or Grapeberry? Pick your Calypso side.\n\nTell us your choice below.","Confirm stock; use current warm design.","assets/calypso-paradise-grapeberry-screenshot.jpg"],["2026-12-09","A good cup downtown","Post","Shop","A good cup and a little downtown pause.\n\nWhat's your usual coffee order?","Confirm coffee offering; warm understated visual.","assets/IMG_2061.jpg"],["2026-12-10","Behind the counter","Story","Store","A little behind-the-counter moment at Collins Market.","Current store photo needed."],["2026-12-11","A Beverley Street detail","Post","Downtown Fact Friday","Topic to confirm: a downtown detail people pass every day. Final caption follows photo selection and fact-checking.","Choose a fresh subject and verify its story. Do not repeat Blackfriars or Clocktower."],["2026-12-14","This or That: sweet vs. salty","Post","Monday This or That","Something sweet or something salty?\n\nWhich side are you choosing today?","Rich to select and photograph two in-stock products."],["2026-12-16","Something sweet","Story","Shop","A little sweetness for your Wednesday. What's your go-to treat?","Confirm pictured treat is stocked.","assets/IMG_2070.jpg"],["2026-12-18","Your downtown holiday stop","Post","Store","Holiday errands call for a little pause.\n\nMake Collins Market part of your next downtown stroll.","Warm interior or window photograph needed."],["2026-12-21","This or That: holiday shopping fuel","Post","Monday This or That","A little fuel for your downtown shopping trip.\n\nWhich bag are you grabbing, Utz Barbeque or Zapp’s Voodoo?","Confirm two products; final caption will name the pair."],["2026-12-23","Holiday hours","Story","Holiday","Holiday hours will be added once confirmed.","Hold until Rich confirms exact hours. Do not publish placeholder."],["2026-12-24","Christmas greeting","Post","Holiday","Wishing our neighbors a peaceful Christmas Eve and a holiday filled with the people who matter most.\n\nWith love from Collins Market.","Subtle warm seasonal treatment; no hours claim."],["2026-12-25","Merry Christmas","Story","Holiday","Merry Christmas from Collins Market.\n\nWishing you a warm day with the people who matter most.","Simple greeting; Fact Friday pauses for Christmas."],["2026-12-28","This or That: your last pick of 2026","Post","Monday This or That","One last This or That for 2026.\n\nWhich one are you reaching for?","Two confirmed products needed."],["2026-12-30","A favorite store moment","Story","Store","One of our favorite little moments from this year.\n\nThanks for making Collins Market part of yours.","Choose a real store photo from this year."],["2026-12-31","Thank you, Staunton","Post","Holiday","Thank you, Staunton.\n\nTo everyone who stopped in, brought a friend, or made us part of their downtown routine: we're grateful.\n\nSee you in 2027.","Warm store photo and subtle thank-you typography."]];
  data.posts = lineup.map(([date,title,type,series,caption,note,image]) => ({
    id: 'cm-' + date, date, dateLabel: new Intl.DateTimeFormat('en-US',{weekday:'long',month:'long',day:'numeric',timeZone:'UTC'}).format(new Date(date)), title,type,series,caption,platform:'Facebook + Instagram',image:image || '',imageNote:(image ? 'Existing preview. ' : 'Graphic needed. ') + note,placeholders:[note],graphicNeeded:!image,existing:false
  }));
  for (const post of data.posts) {
    // Approved coffee creative moved to January 6; December receipt retained in calendar.
    if(post.id === "cm-2026-12-09") continue;
    if (post.date === "2026-11-30") {
      post.id = post.type === "Story" ? "cm-2026-11-30-story" : "cm-2026-11-30-post";
    }
  }

  // Owner's November 27 revision directions. These are not client approvals.
  const revisionNotes = {
  "2026-12-04": "Reel in production: create the Hotel 24 South feature for this slot. Final video and photo permissions still needed.",
  "2026-12-05": "Reshare the Hotel 24 South Reel after its final approval.",
  "2026-12-09": "Replacement beverage-center photo requested. Check prior coffee graphic usage before selecting a fresh visual; final caption follows selection.",
  "2026-12-10": "Current behind-the-counter store photo needed.",
  "2026-12-11": "Choose a different downtown fact from the existing fact list, then verify the fact and select its visual. Topic and final caption pending.",
  "2026-12-14": "Rich to select and photograph two in-stock products, one sweet and one salty.",
  "2026-12-18": "New graphic requested using a warm store interior or window photograph.",
  "2026-12-21": "Keep Monday This or That. Confirm two in-stock products; gift-card idea moves to Wednesday, December 23.",
  "2026-12-23": "Please provide exact holiday hours so the holiday-hours graphic can be created.",
  "2026-12-24": "Photo requested: decorated store interior, existing decorations, or decorations on the white table with the downtown backdrop.",
  "2026-12-25": "Simple Merry Christmas greeting graphic needed. Fact Friday pauses for Christmas.",
  "2026-12-28": "Two confirmed in-stock products needed for the final This or That of 2026.",
  "2026-12-30": "Choose a real store photo from this year.",
  "2026-12-31": "Exterior store photo proposed for the thank-you post; final visual needed."
};
  for (const post of data.posts) {
    // Approved coffee creative moved to January 6; December receipt retained in calendar.
    if(post.id === "cm-2026-12-09") continue;
    if (revisionNotes[post.date]) {
      post.imageNote = revisionNotes[post.date];
      post.placeholders = [revisionNotes[post.date]];
    }
    if (post.date === "2026-12-04") {
      post.image = "assets/nov-14-branding-r4.jpg";
      post.graphicNeeded = false;
      post.imageNote = "Existing branded graphic: November 20 - Hotel 24 South - branding R4. Finished Reel still needed. Photo permission for the source still pending.";
      post.placeholders = [
        "Finished Reel still needed.",
        "Please confirm we may use the Hotel 24 South photo."
      ];
    }
    const reused = "Reused graphic. OK to use unless a newer graphic is supplied.";
    const holidayCards = {
      "2026-12-09": {
        image: "coffee-downtown-v1.png",
        imageNote: reused,
        placeholders: [reused]
      },
      "2026-12-18": {
        image: "assets/holiday/c2-cozy-season-feed.jpg",
        imageNote: reused + " Cory liked this restyle.",
        placeholders: [reused]
      },
      "2026-12-24": {
        image: "assets/holiday/c1-merry-christmas-feed.jpg",
        imageNote: reused + " Cory liked this restyle.",
        placeholders: [reused]
      },
      "2026-12-31": {
        image: "assets/holiday/c4-happy-new-year-feed.jpg",
        imageNote: reused,
        placeholders: [reused]
      }
    };
    if (holidayCards[post.date]) {
      Object.assign(post, holidayCards[post.date], { graphicNeeded: false });
    }
    if (post.date === "2026-12-16") {
      post.image = "something-sweet-branded-v2.png";
      post.type = "Post";
      post.graphicNeeded = false;
      post.caption = "A little taste of Italy, right here at Collins market. 🇮🇹🍫\n\nPernigotti has been crafting chocolate since 1860. From creamy pistachio and tiramisu to raspberry-filled dark chocolate, there’s a little something for every chocolate lover.\n\n#CollinsMarket #DowntownStaunton #ShopLocal";
      post.imageNote = "Approved (Cory).";
      post.placeholders = ["Approved (Cory)."];
    }
    if (post.id === "cm-2026-11-30-story") {
      post.image = "";
      post.video = "Collins-Market-Parade-Story-v4.mp4";
      post.poster = "parade-story-v4-poster.jpg";
      post.graphicNeeded = false;
      post.imageNote = "Ready for review";
      post.placeholders = [];
    }
    if (post.id === "cm-2026-11-30-post") {
      post.image = "assets/nov-20-review-r5.jpg";
      post.graphicNeeded = false;
      post.imageNote = "Keep the 2025 archive photo label. No This or That on November 30. This or That starts back Monday, December 7 (Calypso).";
      post.placeholders = [
        "Keep the 2025 archive photo label.",
        "No This or That on November 30. This or That starts back Monday, December 7 (Calypso)."
      ];
    }

  }
  const openSign = data.posts.find(post => post.date === "2026-12-02");
  Object.assign(openSign, {
    title:"Storefront welcome (open-sign Story v2)",
    image:"",
    video:"Collins-Market-Open-Sign-Story-v2-Final.mp4",
    graphicNeeded:false,
    imageNote:"Tap play and turn sound on.",
    placeholders:["Reusable Story. Confirm the store is open when it runs."],
    sources:[{label:"Open or download the Story video",url:"Collins-Market-Open-Sign-Story-v2-Final.mp4"}]
  });

  Object.assign(data.posts[0], {published:true,graphicNeeded:false,placeholders:[],title:"The Wharf with no water? · Published",caption:"Final v5 video with embedded narration and captions. Published to Facebook and Instagram Stories on November 27.",imageNote:"Published November 27: Facebook at 1:45 p.m. and Instagram at 1:46 p.m. Eastern. Stories only.",existing:true,existingNote:"Completed. Included for reference; no new approval is needed."});
  data.posts[0].sources = [{label:'Watch the final Wharf video (v5)',url:'https://drive.google.com/file/d/1Q43W8leymZKbnm9j2f5eKH2-g_3hDK4X/view'},{label:'Virginia DHR: Wharf Area Historic District',url:'https://www.dhr.virginia.gov/historic-registers/132-0014/'}];
  data.intro = "Hi Rich! There’s nothing left to review for December. Choose Scheduled posts to see what’s coming up or Published archive to see what went out.";
  document.querySelector('.publication-note').textContent = 'You can still reach out to Cory if a scheduled post needs a change.';
  // Distinct gift-card ID prevents feedback from mapping to the holiday-hours Story.
  data.posts.push({"id":"cm-2026-12-23-gift-card","date":"2026-12-23","dateLabel":"Wednesday, December 23","title":"A last-minute Christmas gift","type":"Post","series":"Christmas gift idea","caption":"Still looking for a little something for someone on your list?\n\nA Collins Market gift card lets them choose their own favorites. A thoughtful local gift, just in time for Christmas.","platform":"Facebook + Instagram","image":"","imageNote":"Use the existing Collins Market gift-card graphic after confirming it is current. Gift cards, purchase details and final artwork still need confirmation.","placeholders":["Cory's date/concept direction: December 23. Final artwork and caption require review; nothing scheduled.","Gift-card feedback goes in the form's General Feedback, labeled Dec 23 gift card. The separate Dec 23 decision is for the holiday-hours Story."],"graphicNeeded":true,"existing":false});
  data.posts.sort((a,b) => a.date.localeCompare(b.date));
  data.posts = data.posts.filter((post) => post.date === "2026-11-30" || post.date.startsWith("2026-12"));
  const clientRevisions={"cm-2026-12-05":{"title":"Saturday in Staunton: holiday happenings","caption":"Make a day of downtown this Saturday.\n\nSanta’s Candy Cane Courtyard starts at 9 AM at City National Bank. The Historic Staunton Foundation Holiday House Tour runs noon–6 PM and is ticketed.\n\nExplore, shop local, and make Collins Market part of your Saturday stroll.","type":"Story","platform":"Facebook + Instagram","image":"","video":"https://otvagency.github.io/wbev-preview-k7n4/Collins-Market-Saturday-Dec5-Stabilized-Music-v5.mp4","poster":"https://otvagency.github.io/wbev-preview-k7n4/saturday-dec5-v5-poster.jpg","graphicNeeded":false,"imageNote":"14.5-second Story with music · Ready for review","placeholders":[],"previewLabel":"Final Story for review","sources":[{"label":"Open or download the final Story","url":"https://otvagency.github.io/wbev-preview-k7n4/Collins-Market-Saturday-Dec5-Stabilized-Music-v5.mp4"},{"label":"Visit Staunton: holiday events","url":"https://visitstaunton.com/stauntons-holiday-events-and-happenings/"},{"label":"Historic Staunton Foundation: Holiday House Tour","url":"https://www.historicstaunton.org/"}]},"cm-2026-12-07":{"image":"calypso-store-table-v6.png","graphicNeeded":false,"imageNote":"Revised graphic for review","placeholders":["Please confirm these products are in stock."]},"cm-2026-12-09":{"caption":"A taste of downtown.","imageNote":"Revised caption for review","placeholders":[]},"cm-2026-12-10":{"title":"Staff favorite: Skittles Flavour Flip","caption":"A staff favorite with a little twist. 🌈\n\nHave you tried Skittles Flavour Flip?","image":"staff-favorite-skittles-v2.png","graphicNeeded":false,"imageNote":"Revised graphic for review","placeholders":["Please confirm these products are in stock."]},"cm-2026-12-11":{"title":"Downtown Fact Friday: Our Big Dig","caption":"A little downtown history, right under your feet.\n\nStaunton’s “Our Big Dig” brought improvements above and below Beverley Street, including brick sidewalks, granite curbs and underground utilities.\n\nNext time you’re downtown, take a closer look. Do you remember the work?","imageNote":"Cory is working on this post. It will be ready for review once the creative is finished.","placeholders":[],"previewLabel":"In Production"},"cm-2026-12-14":{"title":"This or That: Honey BBQ vs. Original","caption":"Honey BBQ or Original?\n\nWhich Martin’s Kettle Gold bag are you reaching for?","image":"martins-chips-daylight-v2.png","graphicNeeded":false,"imageNote":"Revised graphic for review","placeholders":["Please confirm these products are in stock."]},"cm-2026-12-18":{"image":"holiday-font-v2.png","graphicNeeded":false,"imageNote":"Revised graphic for review","placeholders":[]},"cm-2026-12-23":{"caption":"Holiday hours at Collins Market:\n\nThursday, December 24: Normal hours\nFriday, December 25: 5–9 PM\nSaturday, December 26: 11 AM–11 PM","image":"","graphicNeeded":false,"placeholders":[],"imageNote":"Holiday hours for December 24 through 26.","previewLabel":"Scheduled Story","video":"https://otvagency.github.io/wbev-preview-k7n4/Collins-Market-Holiday-Hours-Story-v2.mp4","poster":"https://otvagency.github.io/wbev-preview-k7n4/holiday-hours-story-v2-poster.jpg","type":"Story","date":"2026-12-25","dateLabel":"Friday, December 25"},"cm-2026-12-23-gift-card":{"image":"https://otvagency.github.io/wbev-preview-k7n4/gift-card-casual-v3.png","graphicNeeded":false,"placeholders":[],"imageNote":"Published December 23","previewLabel":"Published creative","sources":[{"label":"View on Facebook","url":"https://www.facebook.com/122222985446527908/posts/122226792878527908"},{"label":"View on Instagram","url":"https://www.instagram.com/p/DhTxRTmoLPv/"}]},"cm-2026-12-21":{"image":"https://otvagency.github.io/wbev-preview-k7n4/this-or-that-chips-dec21-v1.png","graphicNeeded":false,"placeholders":[],"imageNote":"Instagram artwork shown. Facebook used the updated clocktower logo.","previewLabel":"Published creative","sources":[{"label":"View on Facebook","url":"https://www.facebook.com/122222985446527908/posts/122226586622527908"},{"label":"View on Instagram","url":"https://www.instagram.com/p/DhOnBymjX6I/"}]},"cm-2026-12-25":{"image":"","graphicNeeded":false,"placeholders":[],"imageNote":"15-second Christmas Story with music. Tap play to watch with sound.","previewLabel":"Published Story","video":"https://otvagency.github.io/wbev-preview-k7n4/Collins-Market-Christmas-Story.mp4","poster":"https://otvagency.github.io/wbev-preview-k7n4/Collins-Market-Christmas-Story-poster.jpg","type":"Story"},"cm-2026-12-28":{"image":"https://otvagency.github.io/wbev-preview-k7n4/Collins-Market-Dec-28-Snak-Club-v6.png","graphicNeeded":false,"placeholders":[],"imageNote":"Snak Club with the Collins Market clocktower logo.","previewLabel":"Scheduled creative"}};
  // New photos for review. Retain the original post IDs and captions for feedback.
  Object.assign(clientRevisions, {
    "cm-2026-12-24": {"image":"Collins-Market-Dec-24-Christmas-Eve.png","graphicNeeded":false,"placeholders":[],"imageNote":"The Christmas lights in the market window, January 2025.","previewLabel":"Graphic for review"},
    "cm-2026-12-30": {"image":"Collins-Market-Dec-30-Store-Moment.png","graphicNeeded":false,"placeholders":[],"imageNote":"A summer stop at Collins Market, June 2026.","previewLabel":"Scheduled Story"},
    "cm-2026-12-31": {"image":"Collins-Market-Dec-31-Thank-You-Staunton.png","graphicNeeded":false,"placeholders":[],"imageNote":"The market and clocktower on a snowy evening, January 2025.","previewLabel":"Scheduled creative"}
  });
  for(const post of data.posts) if(clientRevisions[post.id]) Object.assign(post,clientRevisions[post.id]);
  data.posts = data.posts.filter(post => post.date >= "2026-12-03" && post.date.startsWith("2026-12") && post.id !== "cm-2026-12-11" && post.id !== "cm-2026-12-24");
  document.querySelector('button[type="submit"]').textContent = 'Create review summary';
  const overview = document.createElement('section');
  overview.className = 'details panel';
  const heading = document.createElement('h2');
  heading.textContent = 'December at Collins Market';
  const detail = document.createElement('p');
  detail.textContent = 'The holiday hours Story is set for Christmas Day. We’ll close out the month with a Snak Club vote on December 28, a favorite store moment on December 30 and a thank-you to Staunton on December 31.';
  overview.append(heading,detail);
  byId('posts').before(overview);
  decemberIntro = data.intro;
  byId("intro").textContent = decemberIntro;
  const posts = byId("posts");
  const reviews = [];
  for (const post of data.posts) {
    // Approved coffee creative moved to January 6; December receipt retained in calendar.
    if(post.id === "cm-2026-12-09") continue;
    // Keep production instructions out of the client review cards.
    const clientNotes = {
  "cm-2026-11-30-story": [
    "Ready for review",
    []
  ],
  "cm-2026-11-30-post": [
    "Okay to repurpose old graphics",
    []
  ],
  "cm-2026-12-02": [
    "Ready for review",
    []
  ],
  "cm-2026-12-04": [
    "Reel in progress",
    [
      "Please confirm we may use the Hotel 24 South photo."
    ]
  ],
  "cm-2026-12-05": [
    "Okay to repurpose old graphics",
    []
  ],
  "cm-2026-12-07": [
    "Okay to repurpose old graphics",
    [
      "Please confirm both flavors are in stock."
    ]
  ],
  "cm-2026-12-09": ["Ready for review", []],
  "cm-2026-12-10": [
    "Needs new graphic",
    [
      "Please take and upload new behind-the-counter photos."
    ]
  ],
  "cm-2026-12-11": [
    "Needs new graphic",
    []
  ],
  "cm-2026-12-14": [
    "Needs new graphic",
    [
      "Please take and upload new photos of two in-stock products: one sweet and one salty."
    ]
  ],
  "cm-2026-12-16": [
    "Ready for review",
    []
  ],
  "cm-2026-12-18": [
    "Needs new graphic",
    [
      "Please take and upload new photos of the store interior or window."
    ]
  ],
  "cm-2026-12-21": [
    "Needs new graphic",
    [
      "Please take and upload new photos of two in-stock snacks or drinks."
    ]
  ],
  "cm-2026-12-23": [
    "Needs graphic",
    [
      "Please confirm your holiday hours."
    ]
  ],
  "cm-2026-12-23-gift-card": [
    "Needs graphic",
    []
  ],
  "cm-2026-12-24": [
    "Needs new graphic",
    [
      "Please take and upload new photos of the decorated store interior or window."
    ]
  ],
  "cm-2026-12-25": [
    "Needs graphic",
    []
  ],
  "cm-2026-12-28": [
    "Needs new graphic",
    [
      "Please take and upload new photos of two in-stock products."
    ]
  ],
  "cm-2026-12-30": [
    "Needs new graphic",
    [
      "Please take and upload a new store photo."
    ]
  ],
  "cm-2026-12-31": [
    "Needs new graphic",
    [
      "Please take and upload a new store photo for the year-end thank-you."
    ]
  ]
};
    const [label, requests] = clientNotes[post.id] || ["Needs graphic", []];
    post.imageNote = label;
    post.placeholders = requests;
    post.previewLabel = label;
    if(clientRevisions[post.id]) Object.assign(post,clientRevisions[post.id]);
    // Bind the approved final reel to this review card; keep release approval separate.
    if (post.id === "cm-2026-12-04") {
      post.video = "https://otvagency.github.io/wbev-preview-k7n4/Collins-Market-Hotel-24-South-Reel-v7-review.mp4";
      post.poster = "https://otvagency.github.io/wbev-preview-k7n4/assets/nov-14-branding-r4.jpg";
      post.graphicNeeded = false;
      post.imageNote = "Final Hotel 24 South reel · 41 seconds · Ready for review";
      post.previewLabel = "Final reel for review";
      post.placeholders = ["Please confirm permission to use the historic photos and tour footage before posting."];
    }
    const review = renderPost(post);
    if (!post.published) reviews.push(review);
    posts.append(review.card);
  }

  // Keep the existing January copy and add the same controls used in December.
  for (const card of byId("january-drafts").querySelectorAll("article.post")) {
    const template = byId("post-template").content;
    for (const selector of ["fieldset", ".error", ".notes-label", ".graphic-label"]) {
      card.querySelector(".post-content").append(template.querySelector(selector).cloneNode(true));
    }
    const post = { id: card.id, date: card.querySelector("time").dateTime,
      title: card.querySelector("h3").textContent };
    reviews.push(bindReviewControls(post, card));
  }
  // One shared submission section stays available from either month.
  byId("panel-january").after(byId("feedback"));
  const form = byId("review");
  const progress = byId("progress");
  progress.max = reviews.length;
  function updateCount() {
    const total = reviews.filter(({ decision }) => decision()).length;
    progress.value = total;
    byId("count").textContent = total + " of " + reviews.length + " reviewed";
  }
  function sendToJotform(event) {
    if (event) event.preventDefault();
    const pending = reviews.find((review) => review.decision() === "Request changes" && !review.notes.value.trim());
    if (pending) {
      clearError(pending);
      pending.error.hidden = false;
      pending.error.textContent = "Add a short note describing the changes for this draft.";
      pending.notes.setAttribute("aria-invalid", "true");
      showTab(pending.post.id.startsWith("jan-") ? "january" : "december");
      pending.notes.focus();
      return;
    }
    applyJotformPrefill(reviews, true);
    const target = byId("feedback");
    if (target) target.scrollIntoView({ block: "start" });
  }
  document.querySelector("main").addEventListener("change", (event) => {
    if (event.target.type === "radio") {
      updateCount();
      applyJotformPrefill(reviews, false);
    }
  });
  document.querySelector("main").addEventListener("input", (event) => {
    if (event.target.classList.contains("notes")) applyJotformPrefill(reviews, false);
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    sendToJotform(event);
  });
  const submitLink = document.querySelector(".submit-approvals");
  if (submitLink) submitLink.addEventListener("click", sendToJotform);
  updateCount();
  form.hidden = false;
  byId("tab-december").addEventListener("click", () => showTab("december"));
  byId("tab-january").addEventListener("click", () => showTab("january"));
  const initialTab = location.hash.slice(1);
  // Format badges are display-only, preserving reviewed content versions.
  for (const card of document.querySelectorAll('article.post')) {
    const metadata=card.querySelector('.metadata');
    const review=reviews.find(r=>r.card===card);
    let format=review?.post.type || metadata?.textContent?.split(' · ')[0] || '';
    if (['cm-2026-12-04','cm-2026-12-05'].includes(card.id)) format='Story';
    const label=/story/i.test(format)?'STORY':/reel/i.test(format)?'REEL':/carousel/i.test(format)?'CAROUSEL':/post/i.test(format)?'POST':format.toUpperCase();
    if(!label)continue;
    const badge=document.createElement('span');badge.className='format-badge';badge.textContent=label;
    badge.setAttribute('aria-label','Content format: '+label);
    const colors=label==='STORY'?['#f5e7d1','#663d0d']:label==='REEL'?['#ece4f4','#50336c']:['#e2eeea','#234d40'];
    badge.style.cssText='display:inline-block;align-self:flex-start;width:max-content;padding:7px 13px;margin:8px 0;border:1px solid currentColor;border-radius:6px;font-size:13px;line-height:1.3;letter-spacing:1px;font-weight:800;background:'+colors[0]+';color:'+colors[1]+';';
    if(metadata)metadata.before(badge);else card.prepend(badge);
  }
  // Presentation metadata only. Publication verified against Buffer sent records.
  const statusGroups = [
    {name:'scheduled', title:'Scheduled posts', intro:'These posts are queued for Facebook and Instagram. All times are Eastern.', cards:{'cm-2026-12-23':'December 25 at 4:00 PM ET','cm-2026-12-28':'December 28 at 6:00 PM ET','cm-2026-12-30':'December 30 at 4:00 PM ET','cm-2026-12-31':'December 31 at 4:00 PM ET','jan-2027-01-06':'January 6 at 11:00 AM ET'}},
    {name:'published', title:'Published archive', intro:'Confirmed published to Facebook and Instagram. Stories may no longer be visible after 24 hours.', cards:{'cm-2026-12-04':'December 4','cm-2026-12-05':'December 5','cm-2026-12-07':'December 7','cm-2026-12-10':'December 10','cm-2026-12-14':'December 14','cm-2026-12-16':'December 16','cm-2026-12-18':'December 18','cm-2026-12-21':'December 21','cm-2026-12-23-gift-card':'December 23','cm-2026-12-25':'December 25'}}
  ];
  let lastTab=byId('tab-january'), lastPanel=byId('panel-january');
  for (const group of statusGroups) {
    const items=reviews.filter(r=>group.cards[r.post.id]);
    const tab=document.createElement('button');
    tab.type='button';tab.id='tab-'+group.name;tab.setAttribute('role','tab');
    tab.setAttribute('aria-controls','panel-'+group.name);tab.setAttribute('aria-selected','false');
    tab.textContent=group.name==='published'?group.title:group.title+' ('+items.length+')';lastTab.after(tab);lastTab=tab;
    const panel=document.createElement('section');panel.id='panel-'+group.name;panel.hidden=true;
    panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',tab.id);
    const heading=document.createElement('h2');heading.textContent=group.title;
    const info=document.createElement('p');info.textContent=group.intro;panel.append(heading,info);
    lastPanel.after(panel);lastPanel=panel;group.tab=tab;group.panel=panel;
    for (const review of items) {
      const copy=review.card.cloneNode(true);
      copy.removeAttribute('id');copy.removeAttribute('aria-labelledby');copy.hidden=false;
      copy.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
      copy.querySelectorAll('fieldset,.notes-label,.graphic-label,.error,.confirm,.day-upload-link,.day-upload-note,button').forEach(el=>el.remove());
      const label=document.createElement('p');label.className='scheduled-label';
      label.textContent=(group.name==='published'?'Published · ':'Scheduled · ')+group.cards[review.post.id]+' · Facebook + Instagram';
      label.style.cssText='display:block;padding:10px 14px;border:1px solid #50745a;border-radius:8px;background:#e8f2e9;color:#24432e;font-weight:700;';
      copy.prepend(label);
      const caption=copy.querySelector('figcaption');if(caption)caption.textContent=group.name==='published'?'Published creative':'Scheduled creative';
      if (caption && review.post.id === 'cm-2026-12-10') caption.textContent = 'Cover of the published Story';
      if (caption && review.post.id === 'cm-2026-12-18') caption.textContent = 'Evening holiday post. We also shared a previous Downtown Fact Friday that morning.';
      if (caption && review.post.id === 'cm-2026-12-21') caption.textContent = review.post.imageNote;
      panel.append(copy);review.card.hidden=true;review.card.dataset[group.name]='true';
    }
    tab.addEventListener('click',()=>showTab(group.name));
  }
  const revisedPending=new Set(['cm-2026-12-21','cm-2026-12-23','cm-2026-12-25','cm-2026-12-28']);
  const richApproved=new Set(['jan-2027-01-06','cm-2026-12-23-gift-card']);
  const captionApproved=new Set(['cm-2026-12-24','cm-2026-12-31']);
  for(const review of reviews){
    if(review.card.dataset.scheduled || review.card.dataset.published)continue;
    // Rich's December 9 receipt. Approval scope stays separate from release state.
    if(richApproved.has(review.post.id)){
      review.card.dataset.production='true';
      const label=document.createElement('p');label.className='client-approved-label';
      label.textContent='Approved • Awaiting scheduling';
      label.style.cssText='padding:10px 14px;border:1px solid #50745a;border-radius:8px;background:#e8f2e9;color:#24432e;font-weight:800;';
      review.card.prepend(label);
      continue;
    }
    if(['cm-2026-12-11','jan-2027-01-01'].includes(review.post.id)){
      review.card.dataset.production='true';
      const label=document.createElement('p');label.className='production-label';label.textContent=review.post.id==='jan-2027-01-01'?'Needs Photo':'In Production';
      label.style.cssText='padding:10px 14px;border:1px solid #80766b;border-radius:8px;background:#eee9e2;color:#4b4238;font-weight:800;';
      review.card.prepend(label);
      if(review.post.id==='cm-2026-12-11'){
        const note=document.createElement('p');note.textContent='Cory is working on this post. It will be ready for review once the creative is finished.';label.after(note);
        review.card.querySelectorAll('.day-upload-link,.day-upload-note').forEach(el=>el.remove());
      }
      continue;
    }
    const label=document.createElement('p');label.className='needs-review-label';
    label.textContent = captionApproved.has(review.post.id)
      ? 'Concept and caption approved • Please review the graphic'
      : revisedPending.has(review.post.id) ? 'Revised • Needs Review' : 'Needs Review';
    label.style.cssText='display:block;padding:10px 14px;margin:0 0 12px;border:1px solid #946416;border-radius:8px;background:#fff2d5;color:#67420b;font-weight:800;';
    review.card.prepend(label);
  }
  const previousShowTab=showTab;
  showTab=function(name) {
    const group=statusGroups.find(g=>g.name===name);
    previousShowTab(group?'december':name);
    for(const item of statusGroups){item.panel.hidden=item!==group;item.tab.setAttribute('aria-selected',String(item===group));}
    if(group){
      byId('tab-december').setAttribute('aria-selected','false');byId('panel-december').hidden=true;
      byId('subtitle').textContent=group.title;byId('intro').textContent=group.intro;
      history.replaceState(null,'','#'+name);
    }
    document.querySelectorAll('button').forEach(b=>{if(['Review posts','Finish review'].includes(b.textContent)&&!b.closest('dialog'))b.hidden=name!=='january';});
    byId('count').hidden = byId('progress').hidden = name !== 'january';
  };

  // Count only active drafts in the review queue. Keep release history read-only.
  const activeReviews = reviews.filter(r => !r.card.dataset.scheduled && !r.card.dataset.published && !r.card.dataset.production);
  progress.max = activeReviews.length;
  byId("count").textContent = "0 of " + activeReviews.length + " reviewed";
  installReviewFlow(activeReviews);
  showTab(['january','scheduled','published'].includes(initialTab) ? initialTab : 'december');
}

// Guided review: reuse each real card, then submit one native Jotform POST.
function installReviewFlow(reviews) {
  byId("feedback").remove();
  byId("result")?.remove();
  const oldLink = document.querySelector(".submit-approvals");
  const start = document.createElement("button");
  start.type = "button"; start.className = "primary"; start.textContent = "Review posts";
  oldLink.replaceWith(start);
  const summaryButton = document.createElement("button");
  summaryButton.type = "button"; summaryButton.className = "secondary"; summaryButton.textContent = "Finish review";
  start.after(summaryButton);
  const dialog = document.createElement("dialog");
  dialog.className = "client-review"; dialog.setAttribute("aria-label", "Client review");
  dialog.innerHTML = '<div class="review-dialog-bar"><strong>Client review</strong><button type="button" class="close-review">Close</button></div><p class="review-position" aria-live="polite"></p><div class="review-stage"></div><p class="flow-error" role="alert"></p><div class="review-navigation"><button type="button" class="previous-review">Previous</button><button type="button" class="next-review">Next post</button><button type="button" class="finish-review">Finish review</button></div>';
  document.body.append(dialog);
  dialog.addEventListener("change", () => {
    const count = reviews.filter(r => r.decision()).length;
    byId("count").textContent = count + " of " + reviews.length + " reviewed";
    byId("progress").value = count;
  });
  const stage = dialog.querySelector(".review-stage");
  const position = dialog.querySelector(".review-position");
  const error = dialog.querySelector(".flow-error");
  const nav = dialog.querySelector(".review-navigation");
  let active = null, marker = null, queue = [], index = 0, opener = null;
  function restoreCard() {
    if (active && marker) {
      active.card.classList.remove("in-review");
      marker.replaceWith(active.card);
    }
    active = null; marker = null;
  }
  function validCurrent() {
    if (active?.decision() === "Request changes" && !active.notes.value.trim()) {
      error.textContent = "Tell us what should change before continuing.";
      active.notes.focus(); return false;
    }
    error.textContent = ""; return true;
  }
  function openCard(review) {
    restoreCard(); stage.replaceChildren();
    active = review; index = queue.indexOf(review);
    marker = document.createComment("Review card position");
    review.card.before(marker);
    review.card.classList.add("in-review"); stage.append(review.card);
    position.textContent = "Post " + (index + 1) + " of " + queue.length;
    nav.hidden = false; error.textContent = "";
    dialog.querySelector(".previous-review").disabled = index === 0;
    dialog.querySelector(".next-review").textContent = index === queue.length - 1 ? "Review summary" : "Next post";
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }
  function begin(review, button) {
    opener = button;
    const january = review.post.id.startsWith("jan-");
    queue = reviews.filter(r => !r.card.dataset.scheduled && !r.card.dataset.published && !r.card.dataset.production && r.post.id.startsWith("jan-") === january);
    openCard(review);
  }
  // Each decision stays attached to its original date and caption.
  for (const review of reviews) {
    if(review.card.dataset.production)continue;
    const button = document.createElement("button");
    button.type = "button"; button.className = "primary review-card-button"; button.textContent = "Review";
    button.setAttribute("aria-label", "Review " + review.post.date + " " + review.post.title);
    review.card.querySelector(".post-content").append(button);
    button.addEventListener("click", () => begin(review, button));
    review.card.addEventListener("change", () => {
      button.textContent = review.decision() ? review.decision() + " · Edit review" : "Review";
    });
  }
  function close() { restoreCard(); dialog.close(); opener?.focus(); }
  dialog.querySelector(".close-review").addEventListener("click", close);
  dialog.addEventListener("cancel", e => { e.preventDefault(); close(); });
  dialog.querySelector(".previous-review").addEventListener("click", () => { if (validCurrent()) openCard(queue[index - 1]); });
  dialog.querySelector(".next-review").addEventListener("click", () => {
    if (!validCurrent()) return;
    if (index + 1 < queue.length) openCard(queue[index + 1]); else summary();
  });
  dialog.querySelector(".finish-review").addEventListener("click", () => { if (validCurrent()) summary(); });
  start.addEventListener("click", () => {
    const january = byId("tab-january").getAttribute("aria-selected") === "true";
    const month = reviews.filter(r => !r.card.dataset.scheduled && !r.card.dataset.published && !r.card.dataset.production && r.post.id.startsWith("jan-") === january);
    begin(month.find(r => !r.decision()) || month[0], start);
  });
  summaryButton.addEventListener("click", () => { opener = summaryButton; summary(); });
  function summary() {
    restoreCard(); stage.replaceChildren(); nav.hidden = true; error.textContent = "";
    const selected = reviews.filter(r => r.decision());
    position.textContent = selected.length + " reviewed; " + (reviews.length - selected.length) + " left unreviewed.";
    const heading = document.createElement("h2"); heading.textContent = "Send your feedback";
    stage.append(heading);
    const hint = document.createElement("p");
    hint.textContent = "Only the decisions listed below will be sent. You can leave the other posts for later. Nothing publishes automatically.";
    stage.append(hint);
    const list = document.createElement("ul"); list.className = "feedback-summary";
    for (const r of selected) {
      const li = document.createElement("li");
      const text = document.createElement("span");
      text.textContent = r.post.date + " · " + r.post.title + ": " + r.decision() + (r.notes.value.trim() ? " | " + r.notes.value.trim() : "");
      const edit = document.createElement("button"); edit.type = "button"; edit.textContent = "Edit";
      edit.setAttribute("aria-label", "Edit review for " + r.post.title);
      edit.addEventListener("click", () => begin(r, summaryButton));
      li.append(text, edit); list.append(li);
    }
    stage.append(list);
    const nameLabel = document.createElement("label"); nameLabel.textContent = "Your name";
    const name = document.createElement("input"); name.type = "text"; name.autocomplete = "name"; name.value = byId("name").value;
    name.addEventListener("input", () => { byId("name").value = name.value; });
    nameLabel.append(name); stage.append(nameLabel);
    const noteLabel = document.createElement("label"); noteLabel.textContent = "Anything else? (optional)";
    const note = document.createElement("textarea"); note.rows = 3; note.value = byId("events").value;
    note.addEventListener("input", () => { byId("events").value = note.value; });
    noteLabel.append(note); stage.append(noteLabel);
    const send = document.createElement("button"); send.type = "button"; send.className = "primary"; send.textContent = "Send feedback";
    send.disabled = !selected.length;
    stage.append(send);
    const receipt = document.createElement("p"); receipt.className = "plan-note";
    receipt.textContent = "After sending, wait for the submission confirmation. If a connection error appears, use Back to return to your review.";
    stage.append(receipt);
    send.addEventListener("click", () => {
      const pending = reviews.find(r => r.decision() === "Request changes" && !r.notes.value.trim());
      if (pending) { begin(pending, summaryButton); error.textContent = "Tell us what should change before sending."; pending.notes.focus(); return; }
      if (!name.value.trim()) { error.textContent = "Please add your name so we know who reviewed these posts."; name.focus(); return; }
      // Native navigation shows the service's real receipt or validation error.
      // No opaque fetch, hidden iframe, or unverified success message.
      const payload = document.createElement("form");
      payload.method = "POST"; payload.action = "https://submit.jotform.com/submit/263308298774066";
      for (const [key, value] of Object.entries(reviewSubmissionFields(reviews, name.value, note.value))) {
        const input = document.createElement("input"); input.type = "hidden"; input.name = key; input.value = value; payload.append(input);
      }
      document.body.append(payload); payload.submit();
    });
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }
  document.querySelectorAll("#january-drafts > .details p").forEach(p => {
    if (p.textContent.includes("General Feedback")) p.textContent = "Click Review on any post, work through the drafts, and send your feedback once at the end. Upload photos or graphics where requested.";
  });
  byId("plan-note").textContent = "Review each concept and caption, then send feedback once. Final artwork and publishing approval remain separate.";
  decemberIntro = decemberIntro.replace("then submit your decisions in the form at the bottom", "then click Review to record your decisions and send feedback once");
  if (byId("tab-december").getAttribute("aria-selected") === "true") byId("intro").textContent = decemberIntro;
}

function reviewSubmissionFields(reviews, reviewer, extra) {
  const fields = {formID: "263308298774066"};
  const names = reviewer.trim().split(/\s+/);
  fields["q3_q3_fullname1[first]"] = names.shift() || "";
  fields["q3_q3_fullname1[last]"] = names.join(" ");
  const lines = [];
  for (const r of reviews) {
    if (!r.decision()) continue;
    const note = r.notes.value.trim();
    lines.push(r.post.date + " | " + r.post.id + " | " + r.post.title + " | " + r.decision() + (note ? "\nNotes: " + note : ""));
    const mapping = r.post.id === "cm-2026-12-23-gift-card" ? null : (jotformFields[r.post.id] || jotformFields[r.post.date]);
    if (mapping) {
      // Public form input names contain an ID prefix in addition to uniqueName.
      const fieldName = key => key.match(/^q\d+_/)[0] + key;
      fields[fieldName(mapping.decision)] = r.decision();
      if (note) fields[fieldName(mapping.notes)] = note;
    }
  }
  fields.q85_q85_textarea83 = "Client review\n" + lines.join("\n\n") + (extra.trim() ? "\n\nAdditional feedback: " + extra.trim() : "");
  return fields;
}

init().catch(() => {
  byId("count").textContent = "Drafts unavailable";
  const message = byId("load-error");
  message.textContent = "The drafts could not load. Open this page on a static server and refresh.";
  message.hidden = false;
});

