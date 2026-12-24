// Resume page: project filter and printing
$(function () {
  $(".filter").on("click", function () {
    const tag = $(this).data("filter");
    $(".filter").attr("aria-pressed", "false");
    $(this).attr("aria-pressed", "true");

    $(".project").each(function () {
      const tags = String($(this).data("tags")).split(" ");
      $(this).toggle(tag === "all" || tags.includes(tag));
    });
  });

  $("#print-resume").on("click", function () {
    window.print();
  });

  let closed = $();
  $(window)
    .on("beforeprint", function () {
      closed = $("details:not([open])").attr("open", "");
    })
    .on("afterprint", function () {
      closed.removeAttr("open");
    });
});
