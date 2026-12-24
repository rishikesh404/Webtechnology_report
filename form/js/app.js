// Client-side validation, AJAX submission, and formatted confirmation rendering
$(function () {
  const $form = $("#reg-form");
  const $result = $("#result");
  const $status = $("#status");
  const $submitBtn = $("#submit-btn");
  const $progress = $("#progress");
  const $subtitle = $("#form-subtitle");

  const requiredFields = [
    "full_name",
    "usn",
    "dob",
    "phone",
    "email",
    "gender",
    "address",
    "branch",
    "score",
    "declaration"
  ];

  function getValue(name) {
    if (name === "gender") {
      return $form.find('input[name="gender"]:checked').val() || "";
    }
    if (name === "declaration") {
      return $form.find('input[name="declaration"]').is(":checked") ? "yes" : "";
    }
    return String($form.find('[name="' + name + '"]').val() || "").trim();
  }

  const rules = {
    full_name: function (v) {
      return /^[A-Za-z .'-]{2,60}$/.test(v)
        ? ""
        : "Enter your name using letters only (2 to 60 characters).";
    },
    usn: function (v) {
      return /^[A-Za-z0-9]{5,15}$/.test(v)
        ? ""
        : "Enter a valid USN or roll number (5 to 15 alphanumeric characters).";
    },
    dob: function (v) {
      if (!v) return "Select your date of birth.";
      const d = new Date(v + "T00:00:00");
      if (Number.isNaN(d.getTime())) return "Enter a valid date of birth.";
      const today = new Date();
      let age = today.getFullYear() - d.getFullYear();
      const m = today.getMonth() - d.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < d.getDate())) age--;
      return age >= 15 && age <= 100 ? "" : "Enter a valid date of birth (age 15 to 100).";
    },
    phone: function (v) {
      const digits = v.replace(/\D/g, "");
      return digits.length >= 10 && digits.length <= 12
        ? ""
        : "Enter a valid phone number (10 to 12 digits).";
    },
    email: function (v) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
        ? ""
        : "Enter a valid email address.";
    },
    gender: function (v) {
      return v ? "" : "Select a gender.";
    },
    address: function (v) {
      return v.length >= 5 && v.length <= 250
        ? ""
        : "Enter your address (5 to 250 characters).";
    },
    branch: function (v) {
      return v ? "" : "Select a course or branch.";
    },
    score: function (v) {
      if (v === "") return "Enter your score.";
      const type = getValue("score_type");
      const max = type === "CGPA" ? 10 : 100;
      const num = Number(v);
      return Number.isFinite(num) && num >= 0 && num <= max
        ? ""
        : "Enter a score between 0 and " + max + " for " + type + ".";
    },
    declaration: function (v) {
      return v === "yes" ? "" : "Please confirm the declaration.";
    }
  };

  function showError(name, message) {
    $("#" + name + "-error")
      .text(message)
      .closest(".field")
      .toggleClass("invalid", message !== "");
    $form.find('[name="' + name + '"]').attr("aria-invalid", message !== "" ? "true" : "false");
  }

  function validateField(name) {
    const message = rules[name] ? rules[name](getValue(name)) : "";
    showError(name, message);
    return message === "";
  }

  function validateAll() {
    let ok = true;
    requiredFields.forEach(function (name) {
      if (!validateField(name)) ok = false;
    });
    return ok;
  }

  function updateProgress() {
    let filled = 0;
    requiredFields.forEach(function (name) {
      if (getValue(name) !== "") filled++;
    });
    $progress.text(filled + " of " + requiredFields.length + " required fields completed.");
  }

  function focusFirstError() {
    const $first = $form.find(".invalid input, .invalid select, .invalid textarea").first();
    if ($first.length) $first.focus();
  }

  function buildSection(title, rows) {
    const $section = $("<section>");
    $section.append($("<h3>").text(title));
    const $dl = $("<dl>");
    rows.forEach(function (row) {
      if (row[1] === "" || row[1] === null || row[1] === undefined) return;
      $dl.append($("<dt>").text(row[0]));
      $dl.append($("<dd>").text(row[1]));
    });
    $section.append($dl);
    return $section;
  }

  function showResult(response) {
    const d = response.data;
    const submittedDate = new Date(response.submitted_at);
    const formattedDate = Number.isNaN(submittedDate.getTime())
      ? response.submitted_at
      : submittedDate.toLocaleString("en-IN", { dateStyle: "long", timeStyle: "short" });

    $("#reference").text(response.reference);
    $("#submitted-at").text(formattedDate);

    const scoreLabel = d.score_type === "CGPA" ? "CGPA" : "Percentage";
    const scoreValue = d.score_type === "CGPA" ? d.score + " / 10" : d.score + "%";

    $("#summary").empty().append(
      buildSection("Personal details", [
        ["Full name", d.full_name],
        ["USN / Roll number", d.usn],
        ["Date of birth", d.dob + " (age " + d.age + ")"],
        ["Gender", d.gender],
        ["Email", d.email],
        ["Phone", d.phone],
        ["Address", d.address]
      ]),
      buildSection("Academic details", [
        ["Course / Branch", d.branch],
        [scoreLabel, scoreValue],
        ["Comments", d.comments || "None"]
      ])
    );

    $form.prop("hidden", true);
    $subtitle.prop("hidden", true);
    $status.prop("hidden", true);
    $result.prop("hidden", false);
    $("#result-title").focus();
  }

  $form.on("input change", "input, select, textarea", function () {
    const name = this.name;
    if (name === "comments") {
      $("#comments-count").text(this.value.length);
    }
    if (name === "score_type") {
      const max = this.value === "CGPA" ? 10 : 100;
      $("#score").attr("max", max);
      if (getValue("score") !== "") validateField("score");
    }
    if (rules[name]) validateField(name);
    updateProgress();
  });

  $form.on("submit", function (event) {
    event.preventDefault();
    $status.prop("hidden", true);

    if (!validateAll()) {
      $status.text("Please correct the highlighted fields.").prop("hidden", false);
      focusFirstError();
      return;
    }

    $submitBtn.prop("disabled", true).text("Submitting...");

    $.ajax({
      url: $form.attr("action"),
      method: "POST",
      data: $form.serialize(),
      dataType: "json",
      timeout: 15000
    })
      .done(showResult)
      .fail(function (xhr) {
        const res = xhr.responseJSON || {};
        $.each(res.errors || {}, showError);
        $status
          .text(res.message || "Could not submit the form. Check that the PHP server is running and try again.")
          .prop("hidden", false);
        focusFirstError();
      })
      .always(function () {
        $submitBtn.prop("disabled", false).text("Submit registration");
      });
  });

  $form.on("reset", function () {
    setTimeout(function () {
      $form.find(".error").text("");
      $form.find(".field").removeClass("invalid");
      $form.find("[aria-invalid]").attr("aria-invalid", "false");
      $("#comments-count").text("0");
      $("#score").attr("max", "100");
      $status.prop("hidden", true);
      updateProgress();
    }, 0);
  });

  $("#print-btn").on("click", function () {
    window.print();
  });

  $("#edit-btn").on("click", function () {
    $result.prop("hidden", true);
    $form.prop("hidden", false);
    $subtitle.prop("hidden", false);
    $("#full_name").focus();
  });

  $("#new-btn").on("click", function () {
    $form[0].reset();
    $result.prop("hidden", true);
    $form.prop("hidden", false);
    $subtitle.prop("hidden", false);
    $("#full_name").focus();
  });

  updateProgress();
});
