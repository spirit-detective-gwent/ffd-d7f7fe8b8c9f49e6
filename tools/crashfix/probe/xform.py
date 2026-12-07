import re, os
BLOBJS = r"""<script>(function(){var t0=performance.now(),n=0,by=0;
function cv(s){var i=s.indexOf(','),h=s.slice(5,i),m=h.split(';')[0],b=atob(s.slice(i+1)),L=b.length,a=new Uint8Array(L);for(var j=0;j<L;j++)a[j]=b.charCodeAt(j);n++;by+=L;return URL.createObjectURL(new Blob([a],{type:m}))}
function walk(o,d){if(!o||typeof o!=='object'||d>4)return;for(var k in o){var v=o[k];if(typeof v==='string'){if(v.length>1500&&v.lastIndexOf('data:image',0)===0&&v.indexOf(';base64,')>0)o[k]=cv(v)}else if(v&&typeof v==='object')walk(v,d+1)}}
['ASSETS','CLIPS','WORLD','CARD_DATA'].forEach(function(g){walk(window[g],0)});if(window.DS_HAND)window.DS_HAND=cv(window.DS_HAND);
window.__blob={ms:Math.round(performance.now()-t0),n:n,mb:Math.round(by/1e5)/10}})()</script>"""
def esc(m):
    body = m.group(2)
    def r(c):
        o = ord(c.group(0))
        if o > 0xFFFF:
            o -= 0x10000; return '\\u%04x\\u%04x' % (0xD800 + (o >> 10), 0xDC00 + (o & 0x3FF))
        return '\\u%04x' % o
    return m.group(1) + re.sub(r'[^\x00-\xff]', r, body) + '</script>'
def xform(html):
    x = os.environ.get('XFORM', '')
    if 'ascii' in x:
        html = re.sub(r'(<script(?:\s[^>]*)?>)(.*?)</script>', esc, html, flags=re.S)
    if 'blob' in x:
        i = html.index('window.FFF_BUILD='); j = html.index('</script>', i) + len('</script>')
        html = html[:j] + BLOBJS + html[j:]
    return html
