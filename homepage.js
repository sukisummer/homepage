// 直接数出入口数量，新增网站后计数也会自动更新。
var projectCount = $(".project-object").length;

// ===== 1. 点击箱子：打开盖子，随机拿出一个尚未出现的物件 =====
$(".box-button").click(function () {
    var waiting = $(".project-object:not(.out)");
    if (waiting.length === 0) {
        $(".box-hint").text("all unpacked. make yourself at home.");
        return;
    }
    // 随机小数 × 剩余数量，再向下取整得到编号，eq() 选中这个编号。
    // 已经有 out 类的物件不参加抽取，所以不会重复。
    var number = Math.floor(Math.random() * waiting.length);
    var object = waiting.eq(number);
    $(".page").addClass("has-items");
    $(".box-button").addClass("is-open").attr("aria-expanded", "true");
    object.addClass("out").show().attr("tabindex", "0");

    // ===== 2. 从箱口移到 CSS 安排好的位置；内层图形同时从小放大 =====
    // offset() 读取箱子按钮的位置，150、75 是箱口中心在按钮内的坐标。
    // 减去物件自身宽高的一半，让床、鱼等大小不同的东西都从同一个中心出现。
    if (window.innerWidth > 600) {
        var endLeft = object.css("left");
        var endTop = object.css("top");
        var boxPosition = $(".box-button").offset();
        object.css({
            left: boxPosition.left + 150 - object.outerWidth() / 2,
            top: boxPosition.top + 75 - object.outerHeight() / 2,
            opacity: 0
        }).animate({ left: endLeft, top: endTop, opacity: 1 }, 650);
    } else {
        // 手机空间较小，物件改在箱子下方淡入显示。
        object.css("opacity", 0).animate({ opacity: 1 }, 400);
    }
    $(".status").text($(".project-object.out").length + " / " + projectCount + " unpacked");
    $(".reset-button").prop("hidden", false);
    $(".box-hint").text("click again to take something out.");
    if ($(".project-object.out").length === projectCount) {
        $(".box-hint").text("all unpacked. make yourself at home.");
    }
});

// ===== 3. 拖动：沿用课堂的 jQuery UI draggable() =====
// 移动超过 8px 才算拖动，轻点仍可进入网站。
$(".project-object").draggable({
    containment: ".projects",
    scroll: false,
    distance: 8,
    stack: ".project-object"
});

// ===== 4. 全部放回：隐藏物件，清掉拖动位置，盖上箱盖 =====
$(".reset-button").click(function () {
    $(".project-object").stop(true, true).hide().removeClass("out").attr("tabindex", "-1");
    $(".project-object").css({ left: "", top: "", opacity: "", zIndex: "" });
    $(".page").removeClass("has-items");
    $(".box-button").removeClass("is-open").attr("aria-expanded", "false");
    $(".box-hint").text("click the box. take something out.");
    $(".status").text("0 / " + projectCount + " unpacked");
    $(".reset-button").prop("hidden", true);
    $(".box-button").focus();
});

// 窗口大小改变时，重新使用 CSS 的百分比位置或手机布局。
$(window).on("resize", function () {
    $(".project-object").stop(true, true).css({ left: "", top: "" });
});
// 系统开启“减少动态效果”时，操作仍有效，但不播放位移和淡入动画。
if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    $.fx.off = true;
}
