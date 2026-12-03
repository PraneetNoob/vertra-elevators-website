// Local authoring tool. Enter through the ignored outputs HTML page, never the app.
import * as THREE from 'three';
import {frontSway,FRONT_SWAY_SECONDS,FRONT_SWAY_RADIANS} from '../domain/cabin-motion';
import JSZip from 'jszip';
import {BufferTarget,CanvasSource,Output,Quality,WebMOutputFormat} from 'mediabunny';
import {buildCab} from '../app/cabin/buildCab';
import {loadCabinMaterialAssets} from '../app/cabin/materialAssets';
import {createCabinStudio,loadCabinStudioEnvironment} from '../app/cabin/cabinStudio';
import {installCabinReflections} from '../app/cabin/cabinReflections';
import {showRetractedDoors} from '../app/cabin/presentation';
import {defaultCabin} from '../domain/cabin';
import {applyCabinPreset,cabinPresets} from '../domain/cabin-presets';
const button=document.querySelector('button')!,status=document.querySelector('output')!,canvas=document.querySelector('canvas')!;
button.addEventListener('click',async()=>{
  button.disabled=true;
  const width=960,height=1152;
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});renderer.localClippingEnabled=true;renderer.setSize(width,height,false);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(34,width/height,.02,30);
  const [assets,environment]=await Promise.all([loadCabinMaterialAssets(),loadCabinStudioEnvironment()]);
  const studio=createCabinStudio(renderer,scene,camera,environment);studio.resize(width,height);
  const zip=new JSZip(),manifest:any[]=[];
  try{
    for(const [i,p] of cabinPresets.entries()){
      const c=applyCabinPreset(defaultCabin,p.id),cab=buildCab(c,assets);cab.animateGate(1);cab.animateLanding(1);showRetractedDoors(cab.group,true,true);scene.add(cab.group);studio.configure(c);
      const reflections=installCabinReflections(cab.group),duration=FRONT_SWAY_SECONDS,fps=18,frames=duration*fps;
      const target=new THREE.Vector3(0,c.height/1000*.49,0),distance=4.25;
      const film=new Output({format:new WebMOutputFormat(),target:new BufferTarget()});const source=new CanvasSource(canvas,{codec:'vp9',quality:new Quality({bitrate:3_000_000})});film.addVideoTrack(source,{frameRate:fps});await film.start();
      try{for(let frame=0;frame<frames;frame++){
        const angle=frontSway(frame/fps);
        camera.position.set(Math.sin(angle)*distance,target.y+.25,Math.cos(angle)*distance);camera.lookAt(target);camera.updateProjectionMatrix();studio.render();
        if(frame===0)zip.file(p.id+'.jpg',await new Promise<Blob>(resolve=>canvas.toBlob(blob=>resolve(blob!),'image/jpeg',.96)));
        await source.add(frame/fps,1/fps);
        if(frame%8===0){status.textContent=`Rendering ${i+1}/${cabinPresets.length}: ${p.name} · ${frame+1}/${frames}`;await new Promise<void>(r=>requestAnimationFrame(()=>r()))}
      }await film.finalize()}catch(e){await film.cancel();throw e}
      const data=new Blob([film.target.buffer!],{type:'video/webm'});zip.file(p.id+'.webm',data);manifest.push({id:p.id,duration,fps,frames,width,height,motion:"front-only oscillation",maxAngleRadians:FRONT_SWAY_RADIANS,bytes:data.size});
      reflections.dispose();scene.remove(cab.group);cab.dispose();
    }
    zip.file('manifest.json',JSON.stringify(manifest,null,2));
    const archive=await zip.generateAsync({type:'blob',compression:'STORE'});const a=document.createElement('a');a.download='vertra-hd-front-previews.zip';a.href=URL.createObjectURL(archive);a.textContent='Download 13 HD front-sway previews';document.body.append(a);status.textContent='Complete: 13 HD slow front-only cabin previews. Download ready.';
  }catch(e){status.textContent='Error: '+String(e);button.disabled=false}finally{studio.dispose();renderer.dispose();renderer.forceContextLoss()}
});
