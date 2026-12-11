import DOMPurify from 'dompurify'

const ALLOWED_ALIGN =['left', 'center', 'right']
DOMPurify.addHook('uponSanitizeAttribute', (node,data)=>{
    if(data.attrName === 'class' && !ALLOWED_ALIGN.includes(data.attrValue)){
        data.keepAttr=false
    }
})

export function cleanDescription(html) {
  return DOMPurify.sanitize(html ?? '', {
    ALLOWED_TAGS: ['p', 'br', 'img', 'video'],
    ALLOWED_ATTR: ['class', 'src', 'alt', 'controls'],
  })
}