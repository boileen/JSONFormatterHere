from PIL import Image, ImageDraw

def make(size):
    img = Image.new('RGBA', (size, size), (0,0,0,0))
    d = ImageDraw.Draw(img)
    radius = max(4, size//4)
    d.rounded_rectangle([0,0,size-1,size-1], radius=radius, fill=(31,31,31,255))
    stroke = max(2, size//16)
    t, b = size*0.25, size*0.75
    mid = size*0.5
    # left brace
    d.arc([size*0.28, t, size*0.46, t+size*0.18], 180, 270, fill=(247,247,245,255), width=stroke)
    d.arc([size*0.28, b-size*0.18, size*0.46, b], 90, 180, fill=(247,247,245,255), width=stroke)
    d.line([(size*0.37, t+size*0.09), (size*0.33, t+size*0.09)], fill=(247,247,245,255), width=stroke)
    d.line([(size*0.33, t+size*0.09), (size*0.33, mid-size*0.12)], fill=(247,247,245,255), width=stroke)
    d.arc([size*0.18, mid-size*0.12, size*0.33, mid], 270, 360, fill=(247,247,245,255), width=stroke)
    d.arc([size*0.18, mid, size*0.33, mid+size*0.12], 0, 90, fill=(247,247,245,255), width=stroke)
    d.line([(size*0.33, mid+size*0.12), (size*0.33, b-size*0.09)], fill=(247,247,245,255), width=stroke)
    d.line([(size*0.33, b-size*0.09), (size*0.37, b-size*0.09)], fill=(247,247,245,255), width=stroke)
    # right brace
    d.arc([size*0.54, t, size*0.72, t+size*0.18], 270, 360, fill=(247,247,245,255), width=stroke)
    d.arc([size*0.54, b-size*0.18, size*0.72, b], 0, 90, fill=(247,247,245,255), width=stroke)
    d.line([(size*0.63, t+size*0.09), (size*0.67, t+size*0.09)], fill=(247,247,245,255), width=stroke)
    d.line([(size*0.67, t+size*0.09), (size*0.67, mid-size*0.12)], fill=(247,247,245,255), width=stroke)
    d.arc([size*0.67, mid-size*0.12, size*0.82, mid], 180, 270, fill=(247,247,245,255), width=stroke)
    d.arc([size*0.67, mid, size*0.82, mid+size*0.12], 90, 180, fill=(247,247,245,255), width=stroke)
    d.line([(size*0.67, mid+size*0.12), (size*0.67, b-size*0.09)], fill=(247,247,245,255), width=stroke)
    d.line([(size*0.67, b-size*0.09), (size*0.63, b-size*0.09)], fill=(247,247,245,255), width=stroke)
    return img

make(512).save('public/icon-512.png')
make(192).save('public/icon-192.png')
make(180).save('public/apple-touch-icon.png')
make(32).save('public/favicon-32x32.png')
make(16).save('public/favicon-16x16.png')
img = make(48)
img.save('public/favicon.ico', format='ICO', sizes=[(16,16),(32,32),(48,48)])
print('ok')
