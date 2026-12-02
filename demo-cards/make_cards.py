"""Generate MoneyOne demo video cards, LANDSCAPE 1920x1080.
Newspaper-style quote cards for the opening + plain caption cards."""
from PIL import Image, ImageDraw, ImageFont

W, H = 1920, 1080
OUT = r"D:\ILMUcode\moneyone\demo-cards"

CREAM = (255, 253, 252)
PEACH = (253, 240, 234)
CORAL = (242, 153, 121)
INK = (52, 48, 46)
MUTED = (147, 137, 131)
DARKBG = (34, 31, 30)
WHITE = (255, 255, 255)
PAPER = (247, 244, 238)  # newsprint

FONT_DIR = r"C:\Windows\Fonts"

def font(size, bold=True, serif=False):
    names = []
    if serif:
        names = ["georgia.ttf", "times.ttf", "timesbd.ttf"] if not bold else ["georgiab.ttf", "timesbd.ttf"]
    else:
        names = ["nunitobd.ttf", "Nunito-Bold.ttf"] if bold else ["nunito.ttf", "Nunito-Regular.ttf"]
    for name in names:
        try:
            return ImageFont.truetype(FONT_DIR + "\\" + name, size)
        except OSError:
            continue
    return ImageFont.truetype(FONT_DIR + "\\arialbd.ttf" if bold else FONT_DIR + "\\arial.ttf", size)

def wrap(draw, text, f, max_w):
    words, lines, cur = text.split(), [], ""
    for w_ in words:
        t = (cur + " " + w_).strip()
        if draw.textlength(t, font=f) <= max_w:
            cur = t
        else:
            lines.append(cur)
            cur = w_
    if cur:
        lines.append(cur)
    return lines

def save(img, fname):
    img.save(f"{OUT}\\{fname}.png")
    print("saved", fname)

def coral_bar(d, x=120, y=H-120, w=220):
    d.rounded_rectangle([x, y, x+w, y+12], radius=6, fill=CORAL)

def card(fname, bg, fg, main, accent=None, sub=None, accent_color=CORAL, sub_color=MUTED, main_size=96):
    img = Image.new("RGB", (W, H), bg)
    d = ImageDraw.Draw(img)
    f_main = font(main_size)
    f_accent = font(44)
    f_sub = font(40, bold=False)
    max_w = W - 240
    y = H // 2 - 160
    if accent:
        for line in wrap(d, accent, f_accent, max_w):
            d.text((120, y), line, font=f_accent, fill=accent_color)
            y += 64
        y += 30
    for line in wrap(d, main, f_main, max_w):
        d.text((120, y), line, font=f_main, fill=fg)
        y += 128
    if sub:
        y += 40
        for line in wrap(d, sub, f_sub, max_w):
            d.text((120, y), line, font=f_sub, fill=sub_color)
            y += 62
    coral_bar(d)
    save(img, fname)

def news_card(fname, kicker, headline, source, headline_size=84):
    """Newspaper-style card: masthead rule, kicker, serif headline, dateline."""
    img = Image.new("RGB", (W, H), DARKBG)
    d = ImageDraw.Draw(img)
    # paper sheet with slight margin
    m = 60
    d.rounded_rectangle([m, m, W-m, H-m], radius=18, fill=PAPER)
    d.rounded_rectangle([m, m, W-m, H-m], radius=18, outline=(225, 218, 208), width=2)
    px0, px1 = 160, W-160
    # masthead
    d.text((px0, 110), "THE EDGE MALAYSIA", font=font(40), fill=INK)
    d.text((W-160-d.textlength(source_date := source[1], font=font(28, bold=False)), 122), source_date, font=font(28, bold=False), fill=MUTED)
    d.line([px0, 175, px1, 175], fill=INK, width=4)
    d.line([px0, 183, px1, 183], fill=(200, 192, 182), width=2)
    # kicker
    y = 250
    d.text((px0, y), kicker.upper(), font=font(38), fill=CORAL)
    y += 80
    # serif headline
    f_h = font(headline_size, serif=True)
    for line in wrap(d, headline, f_h, px1-px0):
        d.text((px0, y), line, font=f_h, fill=INK)
        y += headline_size + 26
    # dateline
    y += 50
    d.text((px0, y), source[0], font=font(34, bold=False), fill=MUTED)
    # coral bar
    d.rounded_rectangle([px0, H-140, px0+220, H-128], radius=6, fill=CORAL)
    save(img, fname)

# --- newspaper pop cards (opening) ---
news_card("N1-dosm", "The numbers", "Malaysia spent RM707.9 billion online last year \u2014 36.7% of GDP.", ("Department of Statistics Malaysia, via The Edge, 2025", "23 June 2025"), 88)
news_card("N2-pain", "The side effect", "\u201cI don't even realise I've spent so much.\u201d", ("A client of a Malaysian financial planner, The Edge", "23 June 2025"), 88)
news_card("N3-research", "The research", "Mobile payment adoption increases credit card spending by 9.4%.", ("Behavioural finance study, via The Edge Malaysia", "23 June 2025"), 84)
news_card("N4-wallets", "The call, four years ago", "What is most needed is a platform to consolidate all spending in one place.", ("The Edge Malaysia, Comment", ""), 84)
news_card("N5-analogy", "The analogy", "It's like trying to understand your health by checking five different reports \u2014 but never looking at the whole picture.", ("Kevin Neoh, VKA Wealth Planners, The Edge", "23 June 2025"), 76)
news_card("N6-ecosystem", "The fragmentation", "Each tracks spending only within its own ecosystem.", ("The Edge Malaysia", "23 June 2025"), 88)
news_card("N7-fivewallets", "The reality", "\u201cI have at least five e-wallets and counting.\u201d", ("The Edge Malaysia, Comment", ""), 88)
news_card("N8-arduous", "The reality", "\u201cKeeping track of monthly expenses can be arduous.\u201d", ("The Edge Malaysia, Comment", ""), 84)

# --- plain caption cards (landscape) ---
card("01-anchor", DARKBG, WHITE, "Paying got easy.", accent="THE PROBLEM", sub="Tracking didn't.", sub_color=WHITE)
card("02-introducing", CREAM, INK, "Introducing MoneyOne", accent="SO WE BUILT IT", sub="Your Money, All in One Place.")
card("03-tagline", CREAM, INK, "Your Money, All in One Place.", accent="MONEYONE")
card("05-fragmented", DARKBG, WHITE, "Five places. Zero picture.", accent="THE REALITY", sub="TNG \u00b7 Grab \u00b7 Bank \u00b7 Cash \u00b7 Receipts")
card("08-no-typing", CREAM, INK, "AI extraction \u2014 no typing", accent="SCAN A RECEIPT")
card("09-timeline", CREAM, INK, "Everything lands in one timeline", accent="VOICE IN, RECORD OUT")
card("10-trust", CREAM, INK, "Transfers excluded. Duplicates caught.", accent="TRUSTWORTHY NUMBERS")
card("11-where", CREAM, INK, "Where it goes", accent="INSIGHTS", sub="Spending by category")
card("12-when", CREAM, INK, "When it happens", accent="INSIGHTS", sub="Your spending calendar")
card("13-leaks", CREAM, INK, "Money Leaks", accent="INSIGHTS", sub="Spot the silent drains")
card("14-end", DARKBG, WHITE, "Paying got easy. Now tracking is too.", accent="MONEYONE", sub="Built with ILMUcode \u00b7 moneyone.vercel.app")
print("done")
