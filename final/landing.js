// 正常打开首页（包括 #top）时保留开场标题；只有直达后面内容时才跳过。
var section = window.location.hash;
if (section === '#comic' || section === '#film' || section === '#idea' || section === '#story' || section === '#introduction') {
  $('body').addClass('skip-intro');
}

// 滚动时比较元素的位置和屏幕下沿；进入画面后添加 is-visible。
// 文字和图片的 opacity / translateY 动画都在 CSS 里，不需要点击触发。
function revealOnScroll() {
  var screenBottom = $(window).scrollTop() + $(window).height() - 35;
  $('.reveal').each(function () {
    if ($(this).offset().top < screenBottom) $(this).addClass('is-visible');
  });
}
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  $('body').addClass('motion-ready');
  $(window).on('scroll resize', revealOnScroll);
  $(window).on('load', revealOnScroll);
  revealOnScroll();
}
