/* Add a type here, then register its workspace mode in nameplate.js. */
window.OGSCustomTypes = [
  { id:'nameplate', style:'name-tag', text:['名牌款','名牌款','Name tag'], action:['客製','客制','Customize'], image:'custom/render/nameplate_face-1024.webp',
    play:['掛包包、掛鑰匙','挂包包、挂钥匙','On a bag or keys'], description:['名字、輪廓、配色','名字、轮廓、配色','Name, outline, colors'], dispatchDays:3 },
  { id:'keyboard', style:'name-clicker', text:['鍵盤按壓款','键盘按压款','Keyboard clicker'],
    startingPrice:80, priceLabel:['NT$80 起','NT$80 起','From NT$80'], play:['逐鍵按壓','逐键按压','Press individual keys'], description:['名字、字體、配色','名字、字体、配色','Name, font, colors'], dispatchDays:3 },
  { id:'press', style:'name-clicker', text:['連字按壓款','连字按压款','Name clicker'], image:'custom/render/press_face-1024.webp',
    play:['一直按','一直按','Keep pressing'], description:['名字、字體、配色','名字、字体、配色','Name, font, colors'], dispatchDays:3, startingPrice:80, priceLabel:['NT$80 起','NT$80 起','From NT$80'] },
];
