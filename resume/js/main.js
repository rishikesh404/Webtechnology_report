// Shared navigation toggle and footer year
$(function () {
  $("#menu-toggle").on("click", function () {
    const expanded = $("#site-nav").toggleClass("open").hasClass("open");
    $(this).attr("aria-expanded", String(expanded));
  });

  $("#year").text(new Date().getFullYear());
});
