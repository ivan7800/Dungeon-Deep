"""Independent Mesa EGL/GLES2 rendering of the runtime shaders/meshes. Not a browser test.
Requires Linux libEGL, libGLESv2, Mesa software rendering, Node and Pillow.
"""
import ctypes as C, ctypes.util, json, os, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageStat
os.environ.setdefault('EGL_PLATFORM','surfaceless')
os.environ.setdefault('LIBGL_ALWAYS_SOFTWARE','1')
E=C.CDLL(ctypes.util.find_library('EGL') or 'libEGL.so.1')
P=C.c_void_p; I=C.c_int; U=C.c_uint; F=C.c_float; B=C.c_char_p

def fn(lib,name,restype,*args):
    f=getattr(lib,name);f.restype=restype;f.argtypes=args;return f

def egl(name,restype,*args):return fn(E,name,restype,*args)
def gl(name,restype,*args):
    address=egl('eglGetProcAddress',P,B)(name.encode())
    if not address:raise RuntimeError('Función GLES no disponible: '+name)
    return C.CFUNCTYPE(restype,*args)(address)
def check(v,msg):
    if not v:raise RuntimeError(msg)
    return v
W,H=1280,720
D=check(egl('eglGetDisplay',P,P)(None),'EGL display');major=I();minor=I()
check(egl('eglInitialize',U,P,C.POINTER(I),C.POINTER(I))(D,C.byref(major),C.byref(minor)),'EGL initialize')
check(egl('eglBindAPI',U,U)(0x30A0),'GLES API')
a=(I*15)(0x3033,1,0x3040,4,0x3024,8,0x3023,8,0x3022,8,0x3025,24,0x3021,8,0x3038)
config=P();n=I();check(egl('eglChooseConfig',U,P,C.POINTER(I),C.POINTER(P),I,C.POINTER(I))(D,a,C.byref(config),1,C.byref(n)) and n.value,'EGL config')
surf=check(egl('eglCreatePbufferSurface',P,P,P,C.POINTER(I))(D,config,(I*5)(0x3057,W,0x3056,H,0x3038)),'Pbuffer')
ctx=check(egl('eglCreateContext',P,P,P,P,C.POINTER(I))(D,config,None,(I*3)(0x3098,2,0x3038)),'GLES2 context')
check(egl('eglMakeCurrent',U,P,P,P,P)(D,surf,surf,ctx),'MakeCurrent')
getstr=gl('glGetString',B,U);print('EGL',major.value,minor.value,'GL',getstr(0x1F02).decode(),'renderer',getstr(0x1F01).decode())

def shader(kind,src):
    obj=gl('glCreateShader',U,U)(kind);ss=B(src);gl('glShaderSource',None,U,I,C.POINTER(B),P)(obj,1,C.byref(ss),None);gl('glCompileShader',None,U)(obj);ok=I();gl('glGetShaderiv',None,U,U,C.POINTER(I))(obj,0x8B81,C.byref(ok));log=C.create_string_buffer(8192);gl('glGetShaderInfoLog',None,U,I,P,P)(obj,len(log),None,log);check(ok.value,log.value.decode());return obj

def render(folder,out):
    vs=shader(0x8B31,(folder/'vertex.glsl').read_bytes());fs=shader(0x8B30,(folder/'fragment.glsl').read_bytes());p=gl('glCreateProgram',U)();attach=gl('glAttachShader',None,U,U);attach(p,vs);attach(p,fs);gl('glLinkProgram',None,U)(p);ok=I();gl('glGetProgramiv',None,U,U,C.POINTER(I))(p,0x8B82,C.byref(ok));log=C.create_string_buffer(8192);gl('glGetProgramInfoLog',None,U,I,P,P)(p,len(log),None,log);check(ok.value,log.value.decode());gl('glUseProgram',None,U)(p)
    uniform=gl('glGetUniformLocation',I,U,B);attr=gl('glGetAttribLocation',I,U,B);tex=U();gl('glGenTextures',None,I,C.POINTER(U))(1,C.byref(tex));gl('glBindTexture',None,U,U)(0x0DE1,tex);atlas=C.create_string_buffer((folder/'atlas.rgba').read_bytes());gl('glTexImage2D',None,U,I,I,I,I,I,U,U,P)(0x0DE1,0,0x1908,*json.loads((folder/'atlas.json').read_text()),0,0x1908,0x1401,atlas)
    param=gl('glTexParameteri',None,U,U,I)
    for key,value in [(0x2801,0x2601),(0x2800,0x2601),(0x2802,0x812F),(0x2803,0x812F)]:param(0x0DE1,key,value)
    gl('glUniform1i',None,I,I)(uniform(p,b'atlas'),0);gl('glEnable',None,U)(0x0B71);gl('glViewport',None,I,I,I,I)(0,0,W,H);buf=U();gl('glGenBuffers',None,I,C.POINTER(U))(1,C.byref(buf));gl('glBindBuffer',None,U,U)(0x8892,buf)
    for name,size,offset in [(b'pos',3,0),(b'normal',3,12),(b'uv',2,24),(b'material',1,32)]:
        at=attr(p,name);check(at>=0,'Atributo ausente '+str(name));gl('glEnableVertexAttribArray',None,U)(at);gl('glVertexAttribPointer',None,U,I,U,C.c_ubyte,I,P)(at,size,0x1406,0,36,P(offset))
    u3=gl('glUniform3f',None,I,F,F,F);u2=gl('glUniform2f',None,I,F,F);u1=gl('glUniform1f',None,I,F);geterror=gl('glGetError',U);hashes=set()
    import hashlib
    for s in json.loads((folder/'scenes.json').read_text()):
        gl('glClearColor',None,F,F,F,F)(.025,.03,.029,1);gl('glClear',None,U)(0x4000|0x0100)
        for k in ['camera','fire','tint','realmLamp','realmFog']:u3(uniform(p,k.encode()),*s[k])
        for i,l in enumerate(s['lamps']):u3(uniform(p,f'lamp{i}'.encode()),*l)
        u2(uniform(p,b'direction'),*s['direction']);u1(uniform(p,b'aspect'),W/H);u1(uniform(p,b'time'),s['time']);u1(uniform(p,b'realmDensity'),s['realmDensity']);data=C.create_string_buffer((folder/(s['name']+'.bin')).read_bytes());gl('glBufferData',None,U,C.c_ssize_t,P,U)(0x8892,s['count']*36,data,0x88E4);gl('glDrawArrays',None,U,I,I)(4,0,s['count']);gl('glFinish',None)();pixels=(C.c_ubyte*(W*H*4))();gl('glReadPixels',None,I,I,I,I,U,U,P)(0,0,W,H,0x1908,0x1401,pixels);err=geterror();check(err==0,f'GL error {err:#x}');im=Image.frombytes('RGBA',(W,H),bytes(pixels)).transpose(Image.Transpose.FLIP_TOP_BOTTOM).convert('RGB');check(max(ImageStat.Stat(im).stddev)>4,'Imagen uniforme');hashes.add(hashlib.sha256(im.tobytes()).hexdigest());im.save(out/(s['name']+'.png'));print('PASS render',s['name'],s['count']//3,'triangles')
    check(len(hashes)==18,'Escenas repetidas');print('PASS: 18 escenas renderizadas en GLES2, shaders compilados y enlazados, sin errores GL. No valida navegador, HUD, audio ni FPS.')
try:
    out=Path(sys.argv[1] if len(sys.argv)>1 else 'native-captures');out.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        folder=Path(tmp);subprocess.run(['node',str(Path(__file__).with_name('native-preview.mjs')),tmp],check=True);render(folder,out)
finally:
    egl('eglMakeCurrent',U,P,P,P,P)(D,None,None,None);egl('eglDestroyContext',U,P,P)(D,ctx);egl('eglDestroySurface',U,P,P)(D,surf);egl('eglTerminate',U,P)(D)
