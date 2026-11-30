import { LobbyTextConfig } from '../types/assets';
import {
  createCanvas,
  createGoldBevelFrameGradient,
  createGoldGradient,
  drawRoundedRectPath,
  drawSparkle,
} from './imageProcessing';
import { MENSCH_MODES, MENSCH_QUICK_CHAT_PHRASES } from './menschAndSocialCatalog';
import { drawAnimatedVfxOverlay } from './tieredRenderer';

function drawPanelBase(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  topCol: string,
  botCol: string,
  radius = 44,
  borderCol?: string
) {
  const pad = 14;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 8;

  drawRoundedRectPath(ctx, pad, pad, w - pad * 2, h - pad * 2, radius);
  const g = ctx.createLinearGradient(0, pad, 0, h - pad);
  g.addColorStop(0, topCol);
  g.addColorStop(0.5, '#2E1065');
  g.addColorStop(1, botCol);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowColor = 'transparent';

  ctx.lineWidth = 7;
  ctx.strokeStyle = borderCol ?? createGoldBevelFrameGradient(ctx, pad, pad, w - pad, h - pad);
  ctx.stroke();

  drawRoundedRectPath(ctx, pad + 8, pad + 8, w - pad * 2 - 16, h - pad * 2 - 16, radius - 6);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.38)';
  ctx.stroke();
  ctx.restore();
}

function drawCoinMini(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = createGoldBevelFrameGradient(ctx, cx - r, cy - r, cx + r, cy + r);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.75, 0, Math.PI * 2);
  ctx.fillStyle = '#F59E0B';
  ctx.fill();
  ctx.restore();
}

function drawDiamondMini(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(-s * 0.35, -s * 0.45);
  ctx.lineTo(s * 0.35, -s * 0.45);
  ctx.lineTo(s * 0.55, -s * 0.08);
  ctx.lineTo(0, s * 0.5);
  ctx.lineTo(-s * 0.55, -s * 0.08);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, -s * 0.5, 0, s * 0.5);
  g.addColorStop(0, '#E0F2FE');
  g.addColorStop(0.5, '#38BDF8');
  g.addColorStop(1, '#0369A1');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();
  ctx.restore();
}

function drawMiniPawn(ctx: CanvasRenderingContext2D, cx: number, cy: number, col: string) {
  ctx.save();
  ctx.fillStyle = col;
  ctx.strokeStyle = '#FEF08A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 20, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 11, cy + 18);
  ctx.lineTo(cx - 4, cy - 8);
  ctx.lineTo(cx + 4, cy - 8);
  ctx.lineTo(cx + 11, cy + 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy - 15, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export async function renderMenschAndSocialAsset(
  assetId: string,
  config: LobbyTextConfig,
  animPhase?: number
): Promise<HTMLCanvasElement | null> {
  const showText = !config.blankMode;
  const isAnim = animPhase !== undefined;
  const p = animPhase ?? 0;

  // 1. Mensch Modes Cards
  const modeDef = MENSCH_MODES.find((m) => m.id === assetId);
  if (modeDef) {
    const [canvas, ctx] = createCanvas(480, 300);
    drawPanelBase(ctx, 480, 300, modeDef.accentTop, modeDef.accentBot, 38);

    // Mini colored Mensch pawns on left
    const pawnColors =
      modeDef.id === 'mensch_mode_team_speed'
        ? ['#22C55E', '#38BDF8']
        : modeDef.id === 'mensch_mode_duel_vip'
        ? ['#EF4444', '#FACC15']
        : ['#EF4444', '#3B82F6', '#FACC15', '#22C55E'];
    pawnColors.forEach((col, i) => {
      drawMiniPawn(ctx, 52 + i * 28, 138 + (i % 2) * 14, col);
    });

    // Entry Coin Box at bottom
    drawRoundedRectPath(ctx, 28, 224, 424, 52, 18);
    ctx.fillStyle = '#0F0724';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#FACC15';
    ctx.stroke();
    drawCoinMini(ctx, 64, 250, 17);

    if (showText) {
      ctx.direction = 'rtl';
      ctx.textAlign = 'right';
      ctx.fillStyle = '#FEF08A';
      ctx.font = '900 32px "Vazirmatn", sans-serif';
      ctx.fillText(modeDef.titleFa, 444, 72);

      ctx.fillStyle = '#E2E8F0';
      ctx.font = '600 18px "Vazirmatn", sans-serif';
      ctx.fillText(modeDef.playersFa, 444, 114);

      ctx.fillStyle = '#C4B5FD';
      ctx.font = '500 16px "Vazirmatn", sans-serif';
      ctx.fillText(modeDef.badgeFa, 444, 152);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#FDE047';
      ctx.font = '800 22px "Vazirmatn", sans-serif';
      ctx.fillText(`ورودی: ${modeDef.entryCoins.toLocaleString('en-US')} سکه`, 254, 252);
    }

    if (isAnim) drawAnimatedVfxOverlay(ctx, 480, 300, p, modeDef.tier, '#FEF08A', 'rgba(250,204,21,0.45)');
    return canvas;
  }

  switch (assetId) {
    // ---- MENSCH MODES & INVITE & QUICK CHAT ----
    case 'mensch_lobby_header_9slice': {
      const [canvas, ctx] = createCanvas(1040, 150);
      drawPanelBase(ctx, 1040, 150, '#581C87', '#14082D', 34);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 44px "Vazirmatn", sans-serif';
        ctx.fillText('انتخاب حالت بازی منچ و میزهای سکه‌ای', 520, 82);
      }
      return canvas;
    }

    case 'mensch_entry_coin_box_9slice': {
      const [canvas, ctx] = createCanvas(340, 76);
      drawRoundedRectPath(ctx, 6, 6, 328, 64, 22);
      ctx.fillStyle = '#120726';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = createGoldGradient(ctx, 6, 6, 334, 70);
      ctx.stroke();
      drawCoinMini(ctx, 44, 38, 21);
      if (showText) {
        ctx.fillStyle = '#FEF08A';
        ctx.font = '800 24px "Vazirmatn", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('ورودی: ۵,۰۰۰ سکه', 194, 40);
      }
      return canvas;
    }

    case 'mensch_invite_modal_9slice': {
      const [canvas, ctx] = createCanvas(960, 1180);
      drawPanelBase(ctx, 960, 1180, '#581C87', '#110726', 50);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 46px "Vazirmatn", sans-serif';
        ctx.fillText('دعوت به میز بازی منچ', 480, 96);
        ctx.fillStyle = '#D8B4FE';
        ctx.font = '600 26px "Vazirmatn", sans-serif';
        ctx.fillText('دوستان و فالوورهای آنلاین خود را به این رقابت دعوت کنید', 480, 152);
      }
      return canvas;
    }

    case 'mensch_invite_friend_row_9slice': {
      const [canvas, ctx] = createCanvas(840, 130);
      drawPanelBase(ctx, 840, 130, '#3B0764', '#1A0B38', 28);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 28px "Vazirmatn", sans-serif';
        ctx.fillText('سارا_گیمر · سطح ۲۴', 790, 58);
        ctx.fillStyle = '#4ADE80';
        ctx.font = '600 20px "Vazirmatn", sans-serif';
        ctx.fillText('آنلاین · آماده بازی منچ', 790, 94);
      }
      return canvas;
    }

    case 'mensch_invite_send_btn_9slice': {
      const [canvas, ctx] = createCanvas(220, 76);
      drawRoundedRectPath(ctx, 6, 6, 208, 64, 32);
      ctx.fillStyle = createGoldGradient(ctx, 6, 6, 214, 70);
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#FFFBEB';
      ctx.stroke();
      if (showText) {
        ctx.fillStyle = '#291503';
        ctx.font = '900 24px "Vazirmatn", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('دعوت به منچ', 110, 40);
      }
      return canvas;
    }

    case 'mensch_gift_drawer_9slice': {
      const [canvas, ctx] = createCanvas(980, 540);
      drawPanelBase(ctx, 980, 540, '#6B21A8', '#14082E', 42);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 36px "Vazirmatn", sans-serif';
        ctx.fillText('ارسال هدیه در بازی منچ (سکه‌ای و الماسی)', 920, 78);
      }
      drawCoinMini(ctx, 140, 74, 24);
      drawDiamondMini(ctx, 74, 74, 42);
      if (isAnim) drawAnimatedVfxOverlay(ctx, 980, 540, p, 4, '#FEF08A', 'rgba(250,204,21,0.4)');
      return canvas;
    }

    case 'mensch_quick_chat_panel_9slice': {
      const [canvas, ctx] = createCanvas(820, 620);
      drawPanelBase(ctx, 820, 620, '#4C1D95', '#130829', 40);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 34px "Vazirmatn", sans-serif';
        ctx.fillText('جملات و متن آماده چت منچ', 760, 72);

        MENSCH_QUICK_CHAT_PHRASES.slice(0, 5).forEach((phrase, i) => {
          const ry = 122 + i * 90;
          drawRoundedRectPath(ctx, 48, ry, 724, 70, 20);
          ctx.fillStyle = 'rgba(255,255,255,0.08)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(250,204,21,0.4)';
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.fillStyle = '#FFFFFF';
          ctx.font = '700 24px "Vazirmatn", sans-serif';
          ctx.fillText(phrase, 748, ry + 42);
        });
      }
      return canvas;
    }

    case 'mensch_quick_chat_pill_9slice': {
      const [canvas, ctx] = createCanvas(560, 86);
      drawRoundedRectPath(ctx, 8, 8, 544, 70, 35);
      ctx.fillStyle = '#2E1065';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#FACC15';
      ctx.stroke();
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 24px "Vazirmatn", sans-serif';
        ctx.fillText(MENSCH_QUICK_CHAT_PHRASES[1], 280, 44);
      }
      return canvas;
    }

    case 'mensch_subtable_unlocked_9slice': {
      const [canvas, ctx] = createCanvas(440, 220);
      drawPanelBase(ctx, 440, 220, '#065F46', '#052E16', 32);
      drawCoinMini(ctx, 70, 146, 28);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 30px "Vazirmatn", sans-serif';
        ctx.fillText('میز باز · ورودی ۲۰,۰۰۰ سکه', 402, 76);
        ctx.fillStyle = '#A7F3D0';
        ctx.font = '700 22px "Vazirmatn", sans-serif';
        ctx.fillText('جایزه برد: ۷۵,۰۰۰ سکه · آماده بازی ✓', 402, 134);
      }
      if (isAnim) drawAnimatedVfxOverlay(ctx, 440, 220, p, 3, '#4ADE80', 'rgba(74,222,128,0.45)');
      return canvas;
    }

    case 'mensch_subtable_locked_9slice': {
      const [canvas, ctx] = createCanvas(440, 220);
      drawPanelBase(ctx, 440, 220, '#334155', '#0F172A', 32, '#94A3B8');
      // Padlock emblem on left
      ctx.save();
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(70, 96, 20, Math.PI, 0);
      ctx.stroke();
      drawRoundedRectPath(ctx, 44, 98, 52, 42, 10);
      ctx.fillStyle = createGoldGradient(ctx, 44, 98, 96, 140);
      ctx.fill();
      ctx.restore();

      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#CBD5E1';
        ctx.font = '900 28px "Vazirmatn", sans-serif';
        ctx.fillText('میز قفل است 🔒 · ۱۵۰,۰۰۰ سکه', 402, 76);
        ctx.fillStyle = '#FCA5A5';
        ctx.font = '700 22px "Vazirmatn", sans-serif';
        ctx.fillText('نیاز به سطح ۲۵۰ کاربر برای باز شدن', 402, 134);
      }
      return canvas;
    }

    case 'mensch_lock_crest_icon': {
      const [canvas, ctx] = createCanvas(160, 160);
      const gold = createGoldGradient(ctx, 30, 20, 130, 140);
      ctx.strokeStyle = gold;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(80, 62, 32, Math.PI, 0);
      ctx.stroke();
      drawRoundedRectPath(ctx, 36, 62, 88, 74, 18);
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#78350F';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(80, 94, 10, 0, Math.PI * 2);
      ctx.fillStyle = '#451A03';
      ctx.fill();
      return canvas;
    }

    case 'mensch_chat_input_bar_9slice': {
      const [canvas, ctx] = createCanvas(760, 92);
      drawRoundedRectPath(ctx, 8, 8, 744, 76, 38);
      ctx.fillStyle = '#120726';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#FACC15';
      ctx.stroke();

      // Send button on left
      drawRoundedRectPath(ctx, 18, 18, 126, 56, 28);
      ctx.fillStyle = createGoldGradient(ctx, 18, 18, 144, 74);
      ctx.fill();

      if (showText) {
        ctx.fillStyle = '#291503';
        ctx.font = '900 22px "Vazirmatn", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('ارسال ⏎', 81, 47);

        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#CBD5E1';
        ctx.font = '600 24px "Vazirmatn", sans-serif';
        ctx.fillText('اینجا بزنید تا کیبورد باز شود و پیام بنویسید...', 722, 48);
      }
      return canvas;
    }

    case 'mensch_voice_mic_btn': {
      const [canvas, ctx] = createCanvas(140, 140);
      ctx.beginPath();
      ctx.arc(70, 70, 58, 0, Math.PI * 2);
      const bg = ctx.createLinearGradient(0, 12, 0, 128);
      bg.addColorStop(0, '#22C55E');
      bg.addColorStop(1, '#14532D');
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#FEF08A';
      ctx.stroke();

      // Gold Mic capsule
      drawRoundedRectPath(ctx, 56, 32, 28, 46, 14);
      ctx.fillStyle = '#FEF08A';
      ctx.fill();
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(70, 66, 24, 0.2, Math.PI - 0.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(70, 90);
      ctx.lineTo(70, 108);
      ctx.moveTo(54, 108);
      ctx.lineTo(86, 108);
      ctx.stroke();
      if (isAnim) drawAnimatedVfxOverlay(ctx, 140, 140, p, 3, '#FEF08A', 'rgba(74,222,128,0.5)');
      return canvas;
    }

    case 'mensch_reroll_diamond_btn_9slice': {
      const [canvas, ctx] = createCanvas(340, 86);
      drawRoundedRectPath(ctx, 6, 6, 328, 74, 37);
      const g = ctx.createLinearGradient(6, 6, 334, 80);
      g.addColorStop(0, '#0EA5E9');
      g.addColorStop(0.5, '#2563EB');
      g.addColorStop(1, '#1E1B4B');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#FEF08A';
      ctx.stroke();
      drawDiamondMini(ctx, 50, 44, 38);
      if (showText) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 23px "Vazirmatn", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('تاس مجدد (۲۰ الماس)', 196, 45);
      }
      if (isAnim) drawAnimatedVfxOverlay(ctx, 340, 86, p, 4, '#E0F2FE', 'rgba(56,189,248,0.5)');
      return canvas;
    }

    case 'mensch_reroll_popup_9slice': {
      const [canvas, ctx] = createCanvas(780, 440);
      drawPanelBase(ctx, 780, 440, '#1D4ED8', '#0F172A', 42);
      drawDiamondMini(ctx, 390, 92, 74);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 38px "Vazirmatn", sans-serif';
        ctx.fillText('تاس مجدد با الماس 🎲💎', 390, 198);
        ctx.fillStyle = '#E0F2FE';
        ctx.font = '600 25px "Vazirmatn", sans-serif';
        ctx.fillText('با پرداخت ۲۰ الماس دوباره تاس بیاندازید', 390, 258);
      }
      if (isAnim) drawAnimatedVfxOverlay(ctx, 780, 440, p, 4, '#E0F2FE', 'rgba(56,189,248,0.45)');
      return canvas;
    }

    // ---- VOICE HOT SECTION (LUXURY ROW 1 BOOST, CUSTOM TITLE & MENSCH INVITE) ----
    case 'voice_hot_section_banner_9slice': {
      const [canvas, ctx] = createCanvas(1020, 170);
      drawPanelBase(ctx, 1020, 170, '#9F1239', '#450A0A', 36);
      drawDiamondMini(ctx, 90, 85, 68);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 38px "Vazirmatn", sans-serif';
        ctx.fillText('تالار طلایی اتاق‌های داغ · صدرنشینان سطر اول 🔥', 960, 74);
        ctx.fillStyle = '#FDE68A';
        ctx.font = '600 23px "Vazirmatn", sans-serif';
        ctx.fillText('درخشش اتاق شما در نخستین ردیف کاخ DARA با اهدای الماس 💎', 960, 126);
      }
      if (isAnim) drawAnimatedVfxOverlay(ctx, 1020, 170, p, 5, '#FEF08A', 'rgba(244,63,94,0.55)');
      return canvas;
    }

    case 'voice_hot_room_card_9slice': {
      const [canvas, ctx] = createCanvas(980, 230);
      drawPanelBase(ctx, 980, 230, '#BE123C', '#2E1065', 38);
      drawDiamondMini(ctx, 88, 115, 76);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 35px "Vazirmatn", sans-serif';
        ctx.fillText('👑 صدرنشین سطر اول · تالار VIP کاخ DARA', 920, 82);
        ctx.fillStyle = '#FBCFE8';
        ctx.font = '600 23px "Vazirmatn", sans-serif';
        ctx.fillText('ویژه بوست الماسی 💎 · دعوت منچ فعال · ۲۵۶ مهمان آنلاین', 920, 146);
      }
      if (isAnim) drawAnimatedVfxOverlay(ctx, 980, 230, p, 5, '#FEF08A', 'rgba(251,113,133,0.55)');
      return canvas;
    }

    case 'voice_hot_badge_flame': {
      const [canvas, ctx] = createCanvas(240, 92);
      drawRoundedRectPath(ctx, 8, 8, 224, 76, 38);
      const bg = ctx.createLinearGradient(8, 8, 232, 84);
      bg.addColorStop(0, '#F43F5E');
      bg.addColorStop(1, '#F59E0B');
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#FEF08A';
      ctx.stroke();
      drawDiamondMini(ctx, 44, 46, 34);
      if (showText) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 22px "Vazirmatn", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('صدرنشین داغ 🔥', 146, 48);
      }
      if (isAnim) drawAnimatedVfxOverlay(ctx, 240, 92, p, 4, '#FFFFFF', 'rgba(244,63,94,0.5)');
      return canvas;
    }

    case 'voice_boost_modal_9slice': {
      const [canvas, ctx] = createCanvas(940, 820);
      drawPanelBase(ctx, 940, 820, '#6B21A8', '#15082E', 46);
      drawDiamondMini(ctx, 470, 94, 88);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 42px "Vazirmatn", sans-serif';
        ctx.fillText('صعود اتاق به سطر اول (بخش داغ)', 470, 200);
        ctx.fillStyle = '#BAE6FD';
        ctx.font = '600 26px "Vazirmatn", sans-serif';
        ctx.fillText('مقدار الماس را انتخاب کنید تا اتاق شما در سطر اول دیده شود', 470, 260);
      }
      if (isAnim) drawAnimatedVfxOverlay(ctx, 940, 820, p, 5, '#BAE6FD', 'rgba(56,189,248,0.45)');
      return canvas;
    }

    case 'voice_boost_diamond_btn_9slice': {
      const [canvas, ctx] = createCanvas(380, 92);
      drawRoundedRectPath(ctx, 8, 8, 364, 76, 38);
      const bg = ctx.createLinearGradient(8, 8, 372, 84);
      bg.addColorStop(0, '#0284C7');
      bg.addColorStop(1, '#1D4ED8');
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#FEF08A';
      ctx.stroke();
      drawDiamondMini(ctx, 56, 46, 38);
      if (showText) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 24px "Vazirmatn", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('بوست با ۲۵۰ الماس', 216, 48);
      }
      return canvas;
    }

    case 'voice_custom_title_modal_9slice': {
      const [canvas, ctx] = createCanvas(880, 520);
      drawPanelBase(ctx, 880, 520, '#581C87', '#130829', 44);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 40px "Vazirmatn", sans-serif';
        ctx.fillText('ویرایش نام دلخواه اتاق صوتی ✍️', 440, 104);
        ctx.fillStyle = '#E9D5FF';
        ctx.font = '600 24px "Vazirmatn", sans-serif';
        ctx.fillText('نام انتخابی شما بلافاصله در لیست داغ نمایش داده می‌شود', 440, 166);
      }
      return canvas;
    }

    case 'voice_title_input_9slice': {
      const [canvas, ctx] = createCanvas(760, 92);
      drawRoundedRectPath(ctx, 8, 8, 744, 76, 26);
      ctx.fillStyle = '#14082C';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#C084FC';
      ctx.stroke();
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FFFBEB';
        ctx.font = '700 26px "Vazirmatn", sans-serif';
        ctx.fillText('شب‌نشینی کاخ DARAQueen · گپ و منچ', 722, 54);
      }
      return canvas;
    }

    case 'voice_mensch_invite_card_9slice': {
      const [canvas, ctx] = createCanvas(860, 360);
      drawPanelBase(ctx, 860, 360, '#15803D', '#0F172A', 40);
      drawMiniPawn(ctx, 84, 160, '#EF4444');
      drawMiniPawn(ctx, 128, 174, '#FACC15');
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 36px "Vazirmatn", sans-serif';
        ctx.fillText('دعوت به بازی منچ از اتاق صوتی 🎲', 810, 92);
        ctx.fillStyle = '#D1FAE5';
        ctx.font = '600 24px "Vazirmatn", sans-serif';
        ctx.fillText('اعضای اتاق را به رقابت منچ سرعتی یا کلاسیک دعوت کنید', 810, 152);
      }
      if (isAnim) drawAnimatedVfxOverlay(ctx, 860, 360, p, 4, '#FEF08A', 'rgba(74,222,128,0.45)');
      return canvas;
    }

    case 'voice_btn_invite_mensch': {
      const [canvas, ctx] = createCanvas(240, 84);
      drawRoundedRectPath(ctx, 6, 6, 228, 72, 36);
      const g = ctx.createLinearGradient(6, 6, 234, 78);
      g.addColorStop(0, '#22C55E');
      g.addColorStop(1, '#15803D');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#FEF08A';
      ctx.stroke();
      if (showText) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 22px "Vazirmatn", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('دعوت منچ 🎲', 120, 44);
      }
      if (isAnim) drawAnimatedVfxOverlay(ctx, 240, 84, p, 3, '#FEF08A', 'rgba(74,222,128,0.45)');
      return canvas;
    }

    case 'voice_diamond_xp_meter_9slice': {
      const [canvas, ctx] = createCanvas(720, 82);
      drawRoundedRectPath(ctx, 8, 8, 704, 66, 33);
      ctx.fillStyle = '#0F172A';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#38BDF8';
      ctx.stroke();
      drawRoundedRectPath(ctx, 18, 20, 420, 42, 21);
      const g = ctx.createLinearGradient(18, 20, 438, 62);
      g.addColorStop(0, '#0284C7');
      g.addColorStop(1, '#FACC15');
      ctx.fillStyle = g;
      ctx.fill();
      drawDiamondMini(ctx, 670, 42, 36);
      if (showText) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 20px "Vazirmatn", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('XP هدیه الماسی: ۳۴۰ / ۵۲۰', 350, 42);
      }
      return canvas;
    }

    // ---- SETTINGS & FOLLOWERS & APP SCREENS ----
    case 'settings_modal_9slice': {
      const [canvas, ctx] = createCanvas(960, 1320);
      drawPanelBase(ctx, 960, 1320, '#4C1D95', '#0F0724', 50);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 48px "Vazirmatn", sans-serif';
        ctx.fillText('تنظیمات بازی و حساب کاربری', 480, 96);
      }
      return canvas;
    }

    case 'settings_row_card_9slice': {
      const [canvas, ctx] = createCanvas(840, 116);
      drawPanelBase(ctx, 840, 116, '#3B0764', '#1E1B4B', 26);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 28px "Vazirmatn", sans-serif';
        ctx.fillText('افکت صوتی و موسیقی کاخ', 790, 66);
      }
      return canvas;
    }

    case 'settings_toggle_on':
    case 'settings_toggle_off': {
      const on = assetId === 'settings_toggle_on';
      const [canvas, ctx] = createCanvas(140, 76);
      drawRoundedRectPath(ctx, 8, 8, 124, 60, 30);
      ctx.fillStyle = on ? '#16A34A' : '#1E1B4B';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = on ? '#FEF08A' : 'rgba(148,163,184,0.6)';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(on ? 100 : 40, 38, 22, 0, Math.PI * 2);
      ctx.fillStyle = on ? '#FEF08A' : '#94A3B8';
      ctx.fill();
      return canvas;
    }

    case 'settings_slider_track_9slice': {
      const [canvas, ctx] = createCanvas(520, 44);
      drawRoundedRectPath(ctx, 6, 10, 508, 24, 12);
      ctx.fillStyle = '#0F0724';
      ctx.fill();
      ctx.strokeStyle = '#A855F7';
      ctx.lineWidth = 2;
      ctx.stroke();

      drawRoundedRectPath(ctx, 10, 14, 340, 16, 8);
      ctx.fillStyle = createGoldGradient(ctx, 10, 14, 350, 30);
      ctx.fill();
      return canvas;
    }

    case 'settings_slider_knob': {
      const [canvas, ctx] = createCanvas(72, 72);
      drawCoinMini(ctx, 36, 36, 28);
      drawSparkle(ctx, 28, 28, 8, '#FFFFFF');
      return canvas;
    }

    case 'settings_btn_action_9slice': {
      const [canvas, ctx] = createCanvas(380, 92);
      drawPanelBase(ctx, 380, 92, '#6B21A8', '#2E1065', 28);
      if (showText) {
        ctx.fillStyle = '#FEF08A';
        ctx.font = '800 28px "Vazirmatn", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('پشتیبانی و قوانین', 190, 48);
      }
      return canvas;
    }

    case 'social_followers_modal_9slice': {
      const [canvas, ctx] = createCanvas(960, 1360);
      drawPanelBase(ctx, 960, 1360, '#1D4ED8', '#0F172A', 50);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 48px "Vazirmatn", sans-serif';
        ctx.fillText('فالوورها، دنبال‌شوندگان و دوستان', 480, 96);
      }
      return canvas;
    }

    case 'social_tabs_bar_9slice': {
      const [canvas, ctx] = createCanvas(880, 96);
      drawRoundedRectPath(ctx, 6, 6, 868, 84, 28);
      ctx.fillStyle = '#0F0724';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#60A5FA';
      ctx.stroke();
      const tabs = ['دوستان منچ (۳۲)', 'دنبال‌شوندگان (۸۴)', 'فالوورها (۱۲۸)'];
      tabs.forEach((t, i) => {
        const x = 18 + i * 284;
        drawRoundedRectPath(ctx, x, 14, 276, 68, 22);
        ctx.fillStyle = i === 2 ? createGoldGradient(ctx, x, 14, x + 276, 82) : 'rgba(255,255,255,0.06)';
        ctx.fill();
        if (showText) {
          ctx.fillStyle = i === 2 ? '#291503' : '#CBD5E1';
          ctx.font = '800 22px "Vazirmatn", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(t, x + 138, 49);
        }
      });
      return canvas;
    }

    case 'social_user_card_9slice': {
      const [canvas, ctx] = createCanvas(860, 146);
      drawPanelBase(ctx, 860, 146, '#1E3A8A', '#0F172A', 30);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 28px "Vazirmatn", sans-serif';
        ctx.fillText('آرمان_سلطان · سطح ۴۵', 805, 62);
        ctx.fillStyle = '#93C5FD';
        ctx.font = '600 21px "Vazirmatn", sans-serif';
        ctx.fillText('دنبال‌کننده شما · آنلاین در اتاق صوتی', 805, 102);
      }
      return canvas;
    }

    case 'social_btn_follow':
    case 'social_btn_following': {
      const following = assetId === 'social_btn_following';
      const [canvas, ctx] = createCanvas(210, 74);
      drawRoundedRectPath(ctx, 6, 6, 198, 62, 31);
      ctx.fillStyle = following ? '#065F46' : createGoldGradient(ctx, 6, 6, 204, 68);
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = following ? '#4ADE80' : '#FFFBEB';
      ctx.stroke();
      if (showText) {
        ctx.fillStyle = following ? '#ECFDF5' : '#291503';
        ctx.font = '800 22px "Vazirmatn", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(following ? 'دنبال شده ✓' : 'دنبال کردن +', 105, 38);
      }
      return canvas;
    }

    case 'notifications_modal_9slice': {
      const [canvas, ctx] = createCanvas(960, 1220);
      drawPanelBase(ctx, 960, 1220, '#581C87', '#13092B', 50);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 46px "Vazirmatn", sans-serif';
        ctx.fillText('اعلان‌ها و دعوت‌نامه‌های جدید', 480, 96);
      }
      return canvas;
    }

    case 'profile_card_modal_9slice': {
      const [canvas, ctx] = createCanvas(960, 1320);
      drawPanelBase(ctx, 960, 1320, '#6B21A8', '#14082D', 50);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 48px "Vazirmatn", sans-serif';
        ctx.fillText(`پروفایل بازیکن · ${config.playerName}`, 480, 96);
      }
      return canvas;
    }

    case 'leaderboard_modal_9slice': {
      const [canvas, ctx] = createCanvas(960, 1320);
      drawPanelBase(ctx, 960, 1320, '#9D174D', '#1E1B4B', 50);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 48px "Vazirmatn", sans-serif';
        ctx.fillText('رتبه‌بندی برترین بازیکنان DARA', 480, 96);
      }
      return canvas;
    }

    case 'messages_modal_9slice': {
      const [canvas, ctx] = createCanvas(960, 1280);
      drawPanelBase(ctx, 960, 1280, '#4338CA', '#0F172A', 50);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 48px "Vazirmatn", sans-serif';
        ctx.fillText('پیام‌ها و گفت‌وگوی دوستان', 480, 96);
      }
      return canvas;
    }

    // ---- UNIVERSAL BACK BUTTON ----
    case 'btn_back_royal': {
      const [canvas, ctx] = createCanvas(140, 140);
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(70, 70, 56, 0, Math.PI * 2);
      const bg = ctx.createLinearGradient(70, 14, 70, 126);
      bg.addColorStop(0, '#4C1D95');
      bg.addColorStop(1, '#14082D');
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 4;
      ctx.strokeStyle = createGoldBevelFrameGradient(ctx, 14, 14, 126, 126);
      ctx.stroke();

      // Sleek RTL forward/back arrow pointing right
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(46, 70);
      ctx.lineTo(94, 70);
      ctx.moveTo(74, 50);
      ctx.lineTo(94, 70);
      ctx.lineTo(74, 90);
      ctx.stroke();
      ctx.restore();
      return canvas;
    }

    // ---- VOICE ROOM CREATION & SETTINGS ----
    case 'voice_create_room_modal_9slice':
    case 'voice_room_settings_modal_9slice': {
      const isCreate = assetId === 'voice_create_room_modal_9slice';
      const [canvas, ctx] = createCanvas(960, isCreate ? 1260 : 1220);
      drawPanelBase(ctx, 960, isCreate ? 1260 : 1220, isCreate ? '#6D28D9' : '#4338CA', '#13072B', 50);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 44px "Vazirmatn", sans-serif';
        ctx.fillText(isCreate ? 'ساخت اتاق صوتی جدید DARA' : 'تنظیمات کامل اتاق صوتی', 480, 96);
      }
      if (isAnim && isCreate) {
        drawAnimatedVfxOverlay(ctx, 960, 1260, p, 4, '#FEF08A', 'rgba(192,132,252,0.45)', undefined, 12);
      }
      return canvas;
    }

    case 'voice_room_password_box_9slice': {
      const [canvas, ctx] = createCanvas(760, 92);
      drawRoundedRectPath(ctx, 6, 6, 748, 80, 24);
      ctx.fillStyle = '#0F0724';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#A855F7';
      ctx.stroke();
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#C4B5FD';
        ctx.font = '600 24px "Vazirmatn", sans-serif';
        ctx.fillText('رمز اتاق خصوصی (اختیاری · ۴ تا ۸ رقم)...', 710, 52);
      }
      return canvas;
    }

    case 'voice_room_mic_count_chip_9slice': {
      const [canvas, ctx] = createCanvas(220, 84);
      drawPanelBase(ctx, 220, 84, '#7E22CE', '#2E1065', 22);
      if (showText) {
        ctx.fillStyle = '#FEF08A';
        ctx.font = '800 24px "Vazirmatn", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('۸ صندلی 🎙️', 110, 44);
      }
      return canvas;
    }

    case 'voice_room_admin_panel_9slice': {
      const [canvas, ctx] = createCanvas(920, 680);
      drawPanelBase(ctx, 920, 680, '#581C87', '#13072B', 44);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 40px "Vazirmatn", sans-serif';
        ctx.fillText('مدیریت مدیران، سکوت و اخراج اتاق', 460, 88);
      }
      return canvas;
    }

    case 'voice_room_bg_picker_9slice': {
      const [canvas, ctx] = createCanvas(880, 280);
      drawPanelBase(ctx, 880, 280, '#3B0764', '#0F0724', 34);
      const swatches = ['#7E22CE', '#BE123C', '#0369A1', '#15803D', '#B45309'];
      swatches.forEach((col, i) => {
        const x = 60 + i * 158;
        drawRoundedRectPath(ctx, x, 86, 134, 152, 20);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.lineWidth = i === 0 ? 4 : 2;
        ctx.strokeStyle = i === 0 ? '#FEF08A' : 'rgba(255,255,255,0.35)';
        ctx.stroke();
      });
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '800 26px "Vazirmatn", sans-serif';
        ctx.fillText('انتخاب پس‌زمینه اتاق صوتی:', 825, 58);
      }
      return canvas;
    }

    // ---- FULL 2D MENSCH BOARD, ARENA BG, SAFE TILE, PAWNS & BOUNCING ARROW ----
    case 'mensch_board_bg_arena': {
      const [canvas, ctx] = createCanvas(1080, 1920);
      const bg = ctx.createRadialGradient(540, 880, 80, 540, 920, 1120);
      bg.addColorStop(0, '#4C1D95');
      bg.addColorStop(0.5, '#1E1B4B');
      bg.addColorStop(1, '#070314');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1080, 1920);

      // Subtle royal diamond damask grid
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.06)';
      ctx.lineWidth = 2;
      for (let x = -540; x < 1620; x += 90) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + 960, 1920);
        ctx.stroke();
      }
      // Stage spotlight behind 2D board
      const spot = ctx.createRadialGradient(540, 940, 40, 540, 940, 560);
      spot.addColorStop(0, 'rgba(250, 204, 21, 0.22)');
      spot.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = spot;
      ctx.fillRect(0, 320, 1080, 1240);
      return canvas;
    }

    case 'mensch_board_2d_full': {
      const [canvas, ctx] = createCanvas(1024, 1024);
      const pad = 28;
      const boardSize = 1024 - pad * 2;
      const cell = boardSize / 15;

      // Outer golden bezel frame
      drawPanelBase(ctx, 1024, 1024, '#312E81', '#0F0724', 46);

      const gridOrigin = pad + 18;
      const gCell = (1024 - gridOrigin * 2) / 15;

      // Draw 15x15 cross track tiles
      const isYard = (r: number, c: number) =>
        (r < 6 && c < 6) || (r < 6 && c >= 9) || (r >= 9 && c < 6) || (r >= 9 && c >= 9);
      const isCenter = (r: number, c: number) => r >= 6 && r <= 8 && c >= 6 && c <= 8;

      const safeStars = new Set(['6,1', '1,8', '8,13', '13,6', '2,6', '6,12', '12,8', '8,2']);

      for (let r = 0; r < 15; r++) {
        for (let c = 0; c < 15; c++) {
          if (isYard(r, c) || isCenter(r, c)) continue;
          const x = gridOrigin + c * gCell;
          const y = gridOrigin + r * gCell;

          let fill = '#F8FAFC';
          // Home stretch colored lanes + start squares
          if (r === 7 && c >= 1 && c <= 5) fill = '#EF4444';
          else if (r === 6 && c === 1) fill = '#EF4444';
          else if (c === 7 && r >= 1 && r <= 5) fill = '#22C55E';
          else if (r === 1 && c === 8) fill = '#22C55E';
          else if (r === 7 && c >= 9 && c <= 13) fill = '#EAB308';
          else if (r === 8 && c === 13) fill = '#EAB308';
          else if (c === 7 && r >= 9 && r <= 13) fill = '#3B82F6';
          else if (r === 13 && c === 6) fill = '#3B82F6';

          drawRoundedRectPath(ctx, x + 2, y + 2, gCell - 4, gCell - 4, 8);
          ctx.fillStyle = fill;
          ctx.fill();
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = '#475569';
          ctx.stroke();

          if (safeStars.has(`${r},${c}`)) {
            // Glowing Star Safe House
            ctx.save();
            ctx.translate(x + gCell / 2, y + gCell / 2);
            ctx.beginPath();
            for (let k = 0; k < 10; k++) {
              const rad = k % 2 === 0 ? gCell * 0.34 : gCell * 0.16;
              const a = (k * Math.PI) / 5 - Math.PI / 2;
              const sx = Math.cos(a) * rad;
              const sy = Math.sin(a) * rad;
              if (k === 0) ctx.moveTo(sx, sy);
              else ctx.lineTo(sx, sy);
            }
            ctx.closePath();
            ctx.fillStyle = fill === '#F8FAFC' ? '#F59E0B' : '#FFFBEB';
            ctx.fill();
            ctx.restore();
          }
        }
      }

      // 4 Home Yards
      const yards = [
        { r: 0, c: 0, col: '#DC2626', dark: '#7F1D1D' },
        { r: 0, c: 9, col: '#16A34A', dark: '#14532D' },
        { r: 9, c: 0, col: '#2563EB', dark: '#1E3A8A' },
        { r: 9, c: 9, col: '#CA8A04', dark: '#713F12' },
      ];
      yards.forEach((yd) => {
        const x = gridOrigin + yd.c * gCell + 4;
        const y = gridOrigin + yd.r * gCell + 4;
        const w = 6 * gCell - 8;
        drawRoundedRectPath(ctx, x, y, w, w, 24);
        const yg = ctx.createLinearGradient(x, y, x + w, y + w);
        yg.addColorStop(0, yd.col);
        yg.addColorStop(1, yd.dark);
        ctx.fillStyle = yg;
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#FEF08A';
        ctx.stroke();

        // Inner white courtyard
        drawRoundedRectPath(ctx, x + gCell * 0.75, y + gCell * 0.75, w - gCell * 1.5, w - gCell * 1.5, 20);
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.fill();

        // 4 pawn base slots
        const offsets = [
          [w * 0.34, w * 0.34],
          [w * 0.66, w * 0.34],
          [w * 0.34, w * 0.66],
          [w * 0.66, w * 0.66],
        ];
        offsets.forEach(([ox, oy]) => {
          ctx.beginPath();
          ctx.arc(x + ox, y + oy, gCell * 0.52, 0, Math.PI * 2);
          ctx.fillStyle = yd.col;
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = '#FACC15';
          ctx.stroke();
        });
      });

      // Center 3x3 Finish Crown Zone
      const cx0 = gridOrigin + 6 * gCell;
      const cy0 = gridOrigin + 6 * gCell;
      const cw = 3 * gCell;
      const cmx = cx0 + cw / 2;
      const cmy = cy0 + cw / 2;
      const tris: [number, number, number, number, string][] = [
        [cx0, cy0, cx0, cy0 + cw, '#EF4444'],
        [cx0, cy0, cx0 + cw, cy0, '#22C55E'],
        [cx0 + cw, cy0, cx0 + cw, cy0 + cw, '#EAB308'],
        [cx0, cy0 + cw, cx0 + cw, cy0 + cw, '#3B82F6'],
      ];
      tris.forEach(([x1, y1, x2, y2, col]) => {
        ctx.beginPath();
        ctx.moveTo(cmx, cmy);
        ctx.lineTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.closePath();
        ctx.fillStyle = col;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#FEF08A';
        ctx.stroke();
      });
      ctx.beginPath();
      ctx.arc(cmx, cmy, cw * 0.24, 0, Math.PI * 2);
      ctx.fillStyle = '#1E1B4B';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#FACC15';
      ctx.stroke();
      if (showText) {
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 22px "Vazirmatn", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('👑', cmx, cmy + 2);
      }
      void cell;
      return canvas;
    }

    case 'mensch_safe_tile_star': {
      const [canvas, ctx] = createCanvas(128, 128);
      drawRoundedRectPath(ctx, 8, 8, 112, 112, 22);
      const bg = ctx.createLinearGradient(8, 8, 120, 120);
      bg.addColorStop(0, '#FDE047');
      bg.addColorStop(1, '#D97706');
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#FFFBEB';
      ctx.stroke();

      ctx.save();
      ctx.translate(64, 64);
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? 36 : 16;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();
      return canvas;
    }

    case 'mensch_pawn_2d_set': {
      const [canvas, ctx] = createCanvas(512, 160);
      const cols = ['#EF4444', '#3B82F6', '#FACC15', '#22C55E'];
      cols.forEach((c, i) => {
        ctx.save();
        ctx.translate(64 + i * 128, 84);
        ctx.scale(1.6, 1.6);
        drawMiniPawn(ctx, 0, 0, c);
        ctx.restore();
      });
      return canvas;
    }

    case 'mensch_dice_roll_arrow_vfx': {
      const [canvas, ctx] = createCanvas(256, 300);
      const bounce = isAnim ? Math.sin(p * Math.PI * 2) * 16 : 0;

      // Glowing Dice at bottom
      drawRoundedRectPath(ctx, 64, 152, 128, 128, 28);
      const dg = ctx.createLinearGradient(64, 152, 192, 280);
      dg.addColorStop(0, '#FFFFFF');
      dg.addColorStop(1, '#CBD5E1');
      ctx.fillStyle = dg;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#FACC15';
      ctx.stroke();
      ctx.fillStyle = '#1E1B4B';
      for (const [px, py] of [
        [96, 184],
        [160, 184],
        [128, 216],
        [96, 248],
        [160, 248],
      ]) {
        ctx.beginPath();
        ctx.arc(px, py, 10, 0, Math.PI * 2);
        ctx.fill();
      }

      // Bouncing Golden Arrow pointing down at Dice
      ctx.save();
      ctx.translate(128, 76 + bounce);
      ctx.shadowColor = 'rgba(250, 204, 21, 0.75)';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.moveTo(-22, -46);
      ctx.lineTo(22, -46);
      ctx.lineTo(22, 6);
      ctx.lineTo(44, 6);
      ctx.lineTo(0, 52);
      ctx.lineTo(-44, 6);
      ctx.lineTo(-22, 6);
      ctx.closePath();
      ctx.fillStyle = createGoldGradient(ctx, -44, -46, 44, 52);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#FFFBEB';
      ctx.stroke();
      ctx.restore();
      return canvas;
    }

    case 'mensch_player_hud_corner_9slice': {
      const [canvas, ctx] = createCanvas(360, 120);
      drawPanelBase(ctx, 360, 120, '#312E81', '#0F172A', 28);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '800 24px "Vazirmatn", sans-serif';
        ctx.fillText(config.playerName, 326, 48);
        ctx.fillStyle = '#CBD5E1';
        ctx.font = '600 18px "Vazirmatn", sans-serif';
        ctx.fillText('نوبت شما 🎲', 326, 84);
      }
      return canvas;
    }

    case 'mensch_turn_timer_ring': {
      const [canvas, ctx] = createCanvas(160, 160);
      const endAngle = isAnim ? Math.PI * 2 * (1 - p) : Math.PI * 1.45;
      ctx.beginPath();
      ctx.arc(80, 80, 64, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 10;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(80, 80, 64, -Math.PI / 2, -Math.PI / 2 + endAngle);
      ctx.strokeStyle = '#22C55E';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.stroke();
      return canvas;
    }

    case 'mensch_win_victory_modal_9slice': {
      const [canvas, ctx] = createCanvas(920, 840);
      drawPanelBase(ctx, 920, 840, '#6B21A8', '#14082D', 48);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 54px "Vazirmatn", sans-serif';
        ctx.fillText('🏆 پیروزی باشکوه در منچ! 🏆', 460, 120);
        ctx.fillStyle = '#4ADE80';
        ctx.font = '800 36px "Vazirmatn", sans-serif';
        ctx.fillText('+۱۸,۵۰۰ سکه جایزه میز', 460, 420);
      }
      if (isAnim) drawAnimatedVfxOverlay(ctx, 920, 840, p, 5, '#FEF08A', 'rgba(250,204,21,0.55)', undefined, 9);
      return canvas;
    }

    // ---- PROFILE UPLOAD / BIO / COVER / STATS ----
    case 'profile_avatar_upload_btn': {
      const [canvas, ctx] = createCanvas(300, 88);
      drawPanelBase(ctx, 300, 88, '#0369A1', '#0F172A', 24);
      if (showText) {
        ctx.fillStyle = '#FEF08A';
        ctx.font = '800 22px "Vazirmatn", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('آپلود عکس پروفایل 📷', 150, 45);
      }
      return canvas;
    }

    case 'profile_cover_banner_9slice': {
      const [canvas, ctx] = createCanvas(920, 280);
      drawPanelBase(ctx, 920, 280, '#7E22CE', '#1E1B4B', 38);
      drawSparkle(ctx, 140, 84, 14, '#FEF08A');
      drawSparkle(ctx, 790, 96, 12, '#38BDF8');
      return canvas;
    }

    case 'profile_bio_box_9slice': {
      const [canvas, ctx] = createCanvas(860, 160);
      drawPanelBase(ctx, 860, 160, '#2E1065', '#0F0724', 28);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FDE047';
        ctx.font = '800 24px "Vazirmatn", sans-serif';
        ctx.fillText('درباره من (Bio):', 810, 56);
        ctx.fillStyle = '#E2E8F0';
        ctx.font = '500 22px "Vazirmatn", sans-serif';
        ctx.fillText('عاشق رقابت‌های حرفه‌ای منچ و دورهمی‌های شبانه DARA 👑', 810, 108);
      }
      return canvas;
    }

    case 'profile_stats_card_9slice': {
      const [canvas, ctx] = createCanvas(860, 180);
      drawPanelBase(ctx, 860, 180, '#312E81', '#0F172A', 30);
      if (showText) {
        const stats = [
          ['۱,۴۲۰', 'فالوورها'],
          ['۱۲۸', 'برد منچ'],
          ['۴,۸۵۰', 'هدایا الماسی'],
        ];
        stats.forEach(([v, lbl], i) => {
          const cx = 160 + i * 270;
          ctx.textAlign = 'center';
          ctx.fillStyle = '#FEF08A';
          ctx.font = '900 36px "Vazirmatn", sans-serif';
          ctx.fillText(v, cx, 76);
          ctx.fillStyle = '#CBD5E1';
          ctx.font = '600 22px "Vazirmatn", sans-serif';
          ctx.fillText(lbl, cx, 126);
        });
      }
      return canvas;
    }

    // ---- CLANS / ALLIANCES & LEADERBOARDS ----
    case 'clan_hall_modal_9slice':
    case 'clan_create_modal_9slice':
    case 'clan_settings_modal_9slice': {
      const h = assetId === 'clan_hall_modal_9slice' ? 1320 : assetId === 'clan_create_modal_9slice' ? 1080 : 980;
      const w = assetId === 'clan_hall_modal_9slice' ? 960 : 920;
      const [canvas, ctx] = createCanvas(w, h);
      drawPanelBase(ctx, w, h, '#991B1B', '#14082D', 50);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 44px "Vazirmatn", sans-serif';
        ctx.fillText(
          assetId === 'clan_hall_modal_9slice'
            ? 'تالار اتحادها و کلن‌های شاهانه 🛡️'
            : assetId === 'clan_create_modal_9slice'
            ? 'ساخت اتحاد جدید 🛡️'
            : 'تنظیمات کامل اتحاد',
          w / 2,
          96
        );
      }
      return canvas;
    }

    case 'clan_emblem_crest': {
      const [canvas, ctx] = createCanvas(260, 260);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(130, 24);
      ctx.lineTo(222, 62);
      ctx.lineTo(206, 174);
      ctx.lineTo(130, 236);
      ctx.lineTo(54, 174);
      ctx.lineTo(38, 62);
      ctx.closePath();
      const sg = ctx.createLinearGradient(38, 24, 222, 236);
      sg.addColorStop(0, '#E11D48');
      sg.addColorStop(0.55, '#7E22CE');
      sg.addColorStop(1, '#1E1B4B');
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.lineWidth = 7;
      ctx.strokeStyle = createGoldBevelFrameGradient(ctx, 38, 24, 222, 236);
      ctx.stroke();
      drawSparkle(ctx, 130, 120, 28, '#FEF08A');
      ctx.restore();
      if (isAnim) drawAnimatedVfxOverlay(ctx, 260, 260, p, 4, '#FEF08A', 'rgba(244,63,94,0.5)', undefined, 4);
      return canvas;
    }

    case 'clan_war_banner_9slice': {
      const [canvas, ctx] = createCanvas(880, 240);
      drawPanelBase(ctx, 880, 240, '#B91C1C', '#2E1065', 36);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 38px "Vazirmatn", sans-serif';
        ctx.fillText('نبرد هفتگی اتحادها · جایزه ۱۰۰,۰۰۰ الماس', 820, 96);
        ctx.fillStyle = '#FECDD3';
        ctx.font = '600 24px "Vazirmatn", sans-serif';
        ctx.fillText('امتیاز فعلی اتحاد شما: ۲۴,۸۰۰ · رتبه ۲ جدول', 820, 160);
      }
      if (isAnim) drawAnimatedVfxOverlay(ctx, 880, 240, p, 4, '#FEF08A', 'rgba(244,63,94,0.45)', undefined, 7);
      return canvas;
    }

    case 'clan_member_row_9slice':
    case 'rank_row_card_9slice':
    case 'friend_request_card_9slice': {
      const w = assetId === 'rank_row_card_9slice' ? 860 : 840;
      const h = assetId === 'friend_request_card_9slice' ? 146 : 130;
      const [canvas, ctx] = createCanvas(w, h);
      drawPanelBase(ctx, w, h, '#312E81', '#0F172A', 28);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '800 26px "Vazirmatn", sans-serif';
        ctx.fillText(
          assetId === 'clan_member_row_9slice'
            ? 'آرمان_سلطان · معاون اتحاد'
            : assetId === 'rank_row_card_9slice'
            ? 'رتبه ۴ · DARAQueen · ۹۸,۴۰۰ امتیاز'
            : 'درخواست دوستی از ملیکا_VIP',
          w - 50,
          56
        );
      }
      return canvas;
    }

    case 'rank_podium_top3': {
      const [canvas, ctx] = createCanvas(920, 420);
      drawPanelBase(ctx, 920, 420, '#581C87', '#13072B', 42);
      const pillars = [
        { x: 140, w: 180, h: 170, rank: '۲', col: '#94A3B8', name: 'آرمان' },
        { x: 370, w: 180, h: 230, rank: '۱', col: '#FACC15', name: 'DARAQueen' },
        { x: 600, w: 180, h: 135, rank: '۳', col: '#D97706', name: 'پارسا' },
      ];
      pillars.forEach((pl) => {
        const y = 390 - pl.h;
        drawRoundedRectPath(ctx, pl.x, y, pl.w, pl.h, 20);
        ctx.fillStyle = pl.col;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#FFFBEB';
        ctx.stroke();
        if (showText) {
          ctx.fillStyle = '#1E1B4B';
          ctx.font = '900 44px "Vazirmatn", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(pl.rank, pl.x + pl.w / 2, y + 66);
          ctx.fillStyle = '#FEF08A';
          ctx.font = '800 24px "Vazirmatn", sans-serif';
          ctx.fillText(pl.name, pl.x + pl.w / 2, y - 24);
        }
      });
      if (isAnim) drawAnimatedVfxOverlay(ctx, 920, 420, p, 4, '#FEF08A', 'rgba(250,204,21,0.45)', undefined, 11);
      return canvas;
    }

    case 'rank_tabs_bar_9slice': {
      const [canvas, ctx] = createCanvas(880, 96);
      drawRoundedRectPath(ctx, 6, 6, 868, 84, 24);
      ctx.fillStyle = '#0F0724';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#FACC15';
      ctx.stroke();
      const tabs = ['اتحادها', 'اتاق‌ها', 'هدایا', 'منچ'];
      tabs.forEach((t, i) => {
        const x = 18 + i * 212;
        drawRoundedRectPath(ctx, x, 14, 204, 68, 18);
        ctx.fillStyle = i === 3 ? createGoldGradient(ctx, x, 14, x + 204, 82) : 'rgba(255,255,255,0.06)';
        ctx.fill();
        if (showText) {
          ctx.fillStyle = i === 3 ? '#291503' : '#E2E8F0';
          ctx.font = '800 22px "Vazirmatn", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(t, x + 102, 49);
        }
      });
      return canvas;
    }

    // ---- PRIVATE MESSAGING, BLOCKING & SUGGESTED FEATURES ----
    case 'pm_chat_modal_9slice': {
      const [canvas, ctx] = createCanvas(960, 1280);
      drawPanelBase(ctx, 960, 1280, '#1D4ED8', '#0F172A', 50);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 44px "Vazirmatn", sans-serif';
        ctx.fillText('گفت‌وگوی خصوصی امن 💬', 480, 96);
      }
      return canvas;
    }

    case 'pm_bubble_mine_9slice':
    case 'pm_bubble_theirs_9slice': {
      const mine = assetId === 'pm_bubble_mine_9slice';
      const [canvas, ctx] = createCanvas(640, 110);
      drawPanelBase(ctx, 640, 110, mine ? '#7E22CE' : '#1E3A8A', mine ? '#3B0764' : '#0F172A', 26);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '600 24px "Vazirmatn", sans-serif';
        ctx.fillText(mine ? 'سلام! پایه یه دست منچ سرعتی هستی؟ 🎲' : 'حتما، دعوت رو بفرست الان میام!', 596, 62);
      }
      return canvas;
    }

    case 'pm_input_bar_9slice': {
      const [canvas, ctx] = createCanvas(860, 96);
      drawRoundedRectPath(ctx, 6, 6, 848, 84, 30);
      ctx.fillStyle = '#0F0724';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#60A5FA';
      ctx.stroke();
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#94A3B8';
        ctx.font = '600 24px "Vazirmatn", sans-serif';
        ctx.fillText('پیام خصوصی خود را بنویسید...', 805, 54);
      }
      return canvas;
    }

    case 'block_user_modal_9slice': {
      const [canvas, ctx] = createCanvas(860, 580);
      drawPanelBase(ctx, 860, 580, '#991B1B', '#180614', 44, '#FCA5A5');
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 40px "Vazirmatn", sans-serif';
        ctx.fillText('🚫 مسدودسازی و گزارش کاربر', 430, 98);
      }
      return canvas;
    }

    case 'blocked_list_modal_9slice': {
      const [canvas, ctx] = createCanvas(920, 1100);
      drawPanelBase(ctx, 920, 1100, '#7F1D1D', '#14082D', 48);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 42px "Vazirmatn", sans-serif';
        ctx.fillText('لیست کاربران مسدودشده', 460, 94);
      }
      return canvas;
    }

    case 'btn_block_report': {
      const [canvas, ctx] = createCanvas(240, 80);
      drawPanelBase(ctx, 240, 80, '#DC2626', '#450A0A', 24, '#FCA5A5');
      if (showText) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 22px "Vazirmatn", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('مسدود / گزارش 🚫', 120, 41);
      }
      return canvas;
    }

    case 'privacy_dm_policy_card_9slice': {
      const [canvas, ctx] = createCanvas(840, 140);
      drawPanelBase(ctx, 840, 140, '#312E81', '#0F172A', 28);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '800 26px "Vazirmatn", sans-serif';
        ctx.fillText('حریم خصوصی پیام خصوصی: فقط دوستان', 795, 76);
      }
      return canvas;
    }

    case 'gift_log_history_modal_9slice': {
      const [canvas, ctx] = createCanvas(920, 1060);
      drawPanelBase(ctx, 920, 1060, '#6B21A8', '#14082D', 48);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 42px "Vazirmatn", sans-serif';
        ctx.fillText('تاریخچه هدایای دریافتی و ارسالی 🎁', 460, 94);
      }
      return canvas;
    }

    default:
      return null;
  }
}
