# Puts the logo on the Android and iPhone icons and opening screens. Run after make-icons.mjs. Needs: pip install pillow
from PIL import Image; import glob
inset=Image.open('app-icons/icon-inset.png').convert('RGB'); ic=Image.open('app-icons/icon.png'); emblem=Image.open('app-icons/emblem.png'); back=Image.open('app-icons/back.png').convert('RGB')
for f in glob.glob('android/app/src/main/res/drawable*/splash.png')+glob.glob('ios/App/App/Assets.xcassets/Splash.imageset/*.png'):
    w,h=Image.open(f).size; k=int(min(w,h)*1.15); o=back.resize((w,h),Image.BICUBIC); e=emblem.resize((k,k),Image.LANCZOS)
    o.paste(e,((w-k)//2,(h-k)//2),e); o.save(f)
emblem.resize((576,576),Image.LANCZOS).save('android/app/src/main/res/drawable/emblem.png')
for d,s in dict(mdpi=48,hdpi=72,xhdpi=96,xxhdpi=144,xxxhdpi=192).items():
    b=f'android/app/src/main/res/mipmap-{d}/'
    for n in('ic_launcher','ic_launcher_round'): ic.resize((s,s),Image.LANCZOS).save(b+n+'.png')
    f=s*108//48; inset.resize((f,f),Image.LANCZOS).save(b+'ic_launcher_foreground.png')
Image.open('app-icons/icon-square.png').convert('RGB').save(glob.glob('ios/App/App/Assets.xcassets/AppIcon.appiconset/*.png')[0])
