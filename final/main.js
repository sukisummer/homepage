// current 是当前左页的编号（从 0 开始）；每张原图都已写在 HTML 中。
var current = 0;
var total = 12;
var turning = false;
var narrow = window.matchMedia('(max-width: 760px)').matches;

function page(index) { return $('#page-' + (index + 1)); }
function step() { return narrow ? 1 : 2; }

// 只切换 class 来显示页码，不在翻页时创建新的图片地址。
function renderPages() {
  closeCharacterCards();
  $('.page').removeClass('left-page right-page');
  page(current).addClass('left-page');
  if (!narrow) page(current + 1).addClass('right-page');
  var end = Math.min(current + step(), total);
  $('#page-status').text(String(current + 1).padStart(2, '0') + (narrow ? '' : '–' + String(end).padStart(2, '0')) + ' / 12');
  $('#previous').prop('disabled', current === 0 || turning);
  $('#next').prop('disabled', turning).text(end === total ? 'Read again' : 'Next page');
  $('#progress-fill').css('width', (end / total * 100) + '%');
}

// 在当前页面里打开书，不跳转；关闭后保留首页原来的滚动位置。
var comicReader = document.getElementById('comic-reader');
$('.open-comic').on('click', function (event) {
  event.preventDefault();
  openComic();
});
function openComic() {
  document.querySelector('.home-film video').pause();
  narrow = window.matchMedia('(max-width: 760px)').matches;
  if (!narrow) current = Math.floor(current / 2) * 2;
  if (!comicReader.open) comicReader.showModal();
  $('body').addClass('reading-open');
  renderPages();
}
$('#close-reader').on('click', function () { comicReader.close(); });
$('#comic-reader').on('close', function () {
  closeCharacterCards();
  $('body').removeClass('reading-open');
  // 从旧的阅读链接进入时，关闭书也回到首页，不重复弹出。
  if (window.location.hash === '#comic') history.replaceState(null, '', window.location.pathname + window.location.search + '#top');
});

// 翻页纸张使用原来图片的副本，不改漫画页本身。
function copyPage(index) { return page(index).find('img').clone(); }

function turn(direction) {
  if (turning) return;
  closeCharacterCards();
  var target = current + direction * step();
  if (target < 0) return;
  if (target >= total) { current = 0; renderPages(); return; }
  turning = true;
  $('#previous, #next').prop('disabled', true);
  var front = direction > 0 ? current + step() - 1 : current;
  var back = direction > 0 ? target : target + step() - 1;
  $('.leaf-front').empty().append(copyPage(front));
  $('.leaf-back').empty().append(copyPage(back));
  // 将新页放在翻动的纸张下面。
  if (narrow) {
    page(current).removeClass('left-page');
    page(target).addClass('left-page');
  } else if (direction > 0) {
    page(current + 1).removeClass('right-page');
    page(target + 1).addClass('right-page');
  } else {
    page(current).removeClass('left-page');
    page(target).addClass('left-page');
  }
  $('#turn-leaf').prop('hidden', false).removeClass('forward backward');
  document.getElementById('turn-leaf').getBoundingClientRect();
  $('#turn-leaf').one('animationend', function () {
    current = target;
    turning = false;
    narrow = window.matchMedia('(max-width: 760px)').matches;
    if (!narrow) current = Math.floor(current / 2) * 2;
    $('#turn-leaf').prop('hidden', true).removeClass('forward backward');
    renderPages();
  });
  $('#turn-leaf').addClass(direction > 0 ? 'forward' : 'backward');
}
$('#previous').on('click', function () { turn(-1); });
$('#next').on('click', function () { turn(1); });

// 点击任何漫画页，放大已加载的图片。Esc 或 Close 关闭。
$('.page').on('click', function (event) {
  if ($(event.target).closest('.character-hotspot, .character-card').length) return;
  if (turning) return;
  closeCharacterCards();
  var index = Number($(this).attr('data-page'));
  if (index === 0) {
    // 第 1 页放大时，同时保留按百分比定位的隐藏按钮和空白介绍框。
    var surface = page(0).find('.page-surface').clone();
    surface.find('.page-artwork').replaceWith(copyPage(0));
    $('.zoom-scroll').empty().append(surface);
  } else {
    $('.zoom-scroll').empty().append(copyPage(index));
  }
  $('#zoom-title').text('Page ' + String(index + 1).padStart(2, '0'));
  document.getElementById('zoom-dialog').showModal();
  $('.zoom-scroll').scrollTop(0).scrollLeft(0);
});
$('#close-zoom').on('click', function () { document.getElementById('zoom-dialog').close(); });

// 人物介绍：使用课堂里学过的点击和 class 切换；不填写未提供的角色资料。
function closeCharacterCards() {
  $('.character-card').prop('hidden', true).removeClass('card-spiky card-long card-short card-black');
  $('.character-hotspot').attr('aria-expanded', 'false');
}
// 使用事件委托，放大阅读中复制出来的按钮也可以点击。
$(document).on('click', '.character-hotspot', function (event) {
  event.stopPropagation(); // 不让点人物同时触发整页放大。
  if (turning) return;
  var wasOpen = $(this).attr('aria-expanded') === 'true';
  var character = $(this).attr('data-character');
  var surface = $(this).closest('.page-surface');
  closeCharacterCards();
  if (wasOpen) return;
  surface.find('.character-card').addClass('card-' + character).prop('hidden', false);
  surface.find('.character-copy').prop('hidden', true);
  surface.find('.character-copy[data-character="' + character + '"]').prop('hidden', false);
  $(this).attr('aria-expanded', 'true');
});
$(document).on('click', '.character-card', function (event) { event.stopPropagation(); });
$(document).on('click', '.close-character', function (event) {
  event.stopPropagation();
  closeCharacterCards();
});
$(document).on('click', function (event) {
  if (!$(event.target).closest('.character-hotspot, .character-card').length) closeCharacterCards();
});
$(document).on('keydown', function (event) {
  if (event.key === 'Escape') closeCharacterCards();
});
$(document).on('keydown', function (event) {
  if (!comicReader.open || document.getElementById('zoom-dialog').open) return;
  if (event.key === 'ArrowRight') { event.preventDefault(); turn(1); }
  if (event.key === 'ArrowLeft') { event.preventDefault(); turn(-1); }
});

// @media 控制外观，这里同步单页／双页的页码。
$(window).on('resize', function () {
  var nextNarrow = window.matchMedia('(max-width: 760px)').matches;
  if (nextNarrow !== narrow && !turning) {
    narrow = nextNarrow;
    if (!narrow) current = Math.floor(current / 2) * 2;
    renderPages();
  }
});
renderPages();
// 兼容旧漫画链接，直接打开同一个页内阅读器。
if (window.location.hash === '#comic') openComic();
