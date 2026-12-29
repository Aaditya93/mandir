// Prepare just the shaders used by the first view, including its reflection.
function prepareShaders(){
 clip();cull();lakeReflection()
 const compile=(target,layer)=>{
  const visible={traverseVisible(){},traverse:visit=>scene.traverseVisible(o=>{if(o.isMesh&&o.layers.isEnabled(layer)&&(layer!==2||o!==lake))visit(o)})}
  renderer.setRenderTarget(target);renderer.compile(visible,camera,scene)
 }
 try{
  // lake.visible starts false. Use the same reflected bounds as the actual draw.
  if(lake.visible){
   camera.updateMatrixWorld();seen.setFromProjectionMatrix(seenMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   lake.updateMatrixWorld()
   if(seen.intersectsObject(lake)){
    const restore=lighten(lake)
    try{compile(lake.getRenderTarget(),2)}finally{restore()}
   }
  }
  inPicture()
  if(POST)fitPictures()
  compile(POST?canvasPicture:null,0)
 }finally{
  renderer.setRenderTarget(null)
  for(const o of skipped)o.visible=true;skipped.length=0
 }
 return ()=>renderer.info.programs.every(p=>p.isReady())
}
