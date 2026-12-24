/* node lantern/art/print.cjs from the TENKA repo, with Playwright and Chromium */
let {chromium}=require("playwright"),fs=require("fs"),path=require("path");
(async()=>{
 let b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||path.resolve("chromium-tmp/chromium"),args:["--no-sandbox"],env:{...process.env,LD_LIBRARY_PATH:path.resolve("chromium-tmp")}});
 let p=await b.newPage();p.on("pageerror",console.error);
 await p.setContent('<canvas id="game"></canvas><canvas id="mini"></canvas>');
 for(let file of ["adventure-env-assets.js","lantern-world.js","lantern-hollow.js","lantern/art/watershed.js"])await p.addScriptTag({path:file});
 let result=await p.evaluate(()=>{makeWorld();createHollow();let m=paintWatershed();return m.toDataURL("image/webp",.87)});
 fs.writeFileSync("lantern/watershed.webp",Buffer.from(result.split(',')[1],'base64'));console.log(result.length);await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
