// 只裁展窗，不改变馆藏照片。路径与原图使用相同的局部坐标。
// 每项为 [底图宽, 高, 展窗, 轮廓]。弹窗、大图、展柜共用。
const ellipse=(x,y,a,b=a)=>`M${x-a} ${y}a${a} ${b} 0 1 0 ${2*a} 0a${a} ${b} 0 1 0 ${-2*a} 0Z`
const windows={
 both:[570,314,[136,60,415,193],ellipse(232.4,157.2,87.4,87.3)+ellipse(457.5,157.5,86,84.6)],
 birdDish:[460,307,[84,7,299,296],ellipse(234.8,154,141.4,139.1)],
 mirror:[385,385,[20,17,343,345],ellipse(191.6,189.4,167.3,167.7)],
 japan:[385,385,[81,80,224,223],ellipse(193,191.6,107.4,107.3)],
 bowl:[385,385,[10,12,365,360],ellipse(192.6,191.95,177.45,174.85)],
 basin:[460,362,[50,117,362,207],'M58 146 C58 128 151 124 229 124 C311 124 402 127 404 146 Q405 152 393 155 C386 168 386 193 379 212 C363 258 340 278 307 296 L306 301 C303 313 269 317 232 317 C195 317 155 313 149 302 L148 294 C113 274 91 243 81 207 C75 187 75 173 69 156 Q58 152 58 146Z'],
 drum:[460,215,[28,32,404,166],'M47 45 C68 40 85 46 98 48 L128 55 Q135 57 137 61 C156 67 175 78 193 81 L199 82 Q203 86 226 86 L230 85 L234 86 Q253 84 263 81 L268 80 Q275 76 282 75 L322 55 L329 51 Q334 51 340 48 C360 43 377 41 392 41 C417 41 423 91 423 110 C423 142 413 172 398 177 Q365 180 334 167 Q329 167 326 165 L275 145 L268 144 L263 142 L239 140 L229 140 Q209 140 199 145 L192 147 L138 171 L131 174 L126 177 Q95 187 55 190 C37 190 37 136 37 111 C37 71 42 50 47 45Z'],
 wreck:[460,307,[13,82,435,196],'M20 116 C21 96 100 89 164 89 C232 88 308 93 371 99 Q437 105 441 118 Q441 123 436 127 C428 155 402 183 371 205 Q332 232 306 246 L308 257 C303 268 270 272 232 272 C186 272 154 268 151 255 L152 243 C118 230 91 211 66 190 C42 166 28 150 25 124 Q20 121 20 116Z'],
 verse:[460,307,[80,2,300,303],ellipse(230,154,144.1,145.2)],
 blooms:[460,307,[82,0,297,306],'M88 145 C90 68 151 8 231 7 C281 7 318 34 346 70 Q379 114 373 163 L368 171 C367 230 310 281 261 293 Q214 306 170 282 C123 260 85 215 88 145Z'],
 mark:[383,349,[18,9,335,329],'M27 163 L35 131 L45 111 L67 86 L86 67 L109 47 L121 37 L138 31 L148 26 L161 21 L173 18 L192 20 L215 21 L238 27 L256 31 L269 37 L282 44 L289 47 L300 66 L311 80 L321 93 L324 116 L332 129 L337 142 L342 174 L342 184 L333 206 L330 226 L313 248 L305 265 L281 285 L257 298 L250 305 L215 323 L204 328 L177 324 L143 322 L138 321 L112 301 L93 286 L79 276 L64 265 L52 234 L43 208 L38 191 L32 178Z'],
 parrot:[599,517,[59,17,476,487],'M209 45 Q223 20 306 23 Q354 23 383 48 C403 45 451 83 478 124 Q498 156 497 175 C540 210 534 325 506 348 Q506 373 468 417 Q420 470 386 471 C361 505 233 506 214 477 Q177 478 135 432 Q91 393 90 353 C54 324 60 202 88 176 C87 133 163 48 209 45Z'],
 shard:[550,368,[118,64,310,256],'M173 308 C128 266 111 207 143 145 C171 92 229 64 289 73 C355 78 414 129 419 202 Q423 266 366 310 L320 302 L279 291 L239 297 L205 300Z']
}
let counter=0
export function plate81(key,src){
 const spec=windows[key]
 if(!spec)return '<img alt="" draggable="false" src="'+src+'">'
 const [w,h,view,path]=spec,id='exhibitClip'+(++counter)
 return `<svg aria-hidden="true" viewBox="${view.join(' ')}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="${id}"><path d="${path}"/></clipPath></defs><image width="${w}" height="${h}" href="${src}" preserveAspectRatio="none" clip-path="url(#${id})"/></svg>`
}
export function exhibitMask81(key,art){
 const spec=windows[key]
 if(!spec)return null
 const [w,h,view,path]=spec,mask=document.createElement('canvas')
 mask.width=art.naturalWidth;mask.height=art.naturalHeight
 const g=mask.getContext('2d')
 g.fillRect(0,0,mask.width,mask.height)
 g.scale(mask.width/w,mask.height/h);g.fillStyle='#fff';g.fill(new Path2D(path))
 return {mask,uv:[view[0]/w,1-(view[1]+view[3])/h,view[2]/w,view[3]/h],aspect:view[2]/view[3]}
}
