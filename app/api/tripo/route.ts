export const runtime="edge";
const BASE="https://openapi.tripo3d.ai/v3";

export async function POST(request:Request){
 const key=process.env.TRIPO_API_KEY;if(!key)return Response.json({error:"TRIPO_API_KEY is not configured"},{status:503});
 const body=await request.json() as{prompt?:string;confirmSpend?:string;accessCode?:string};const prompt=body.prompt?.trim();
 if(!process.env.TRIPO_ACCESS_CODE||body.accessCode?.trim().toUpperCase()!==process.env.TRIPO_ACCESS_CODE.trim().toUpperCase())return Response.json({error:"Invalid 3D generation access code"},{status:403});
 if(!prompt||prompt.length>240)return Response.json({error:"Invalid model prompt"},{status:400});
 if(body.confirmSpend!=="GENERATE_ONE_MODEL")return Response.json({error:"Explicit credit confirmation required"},{status:400});
 const response=await fetch(`${BASE}/generation/text-to-model`,{method:"POST",headers:{Authorization:`Bearer ${key}`,"Content-Type":"application/json"},body:JSON.stringify({prompt:`Game-ready educational landmark for an immersive lesson: ${prompt}. Complete standalone object, accurate recognizable silhouette, textured, no ground plane, no text, no people.`,model:"v3.1-20260211",texture:true,pbr:true,face_limit:12000})});
 const data=await response.json();if(!response.ok||data?.code!==0)return Response.json({error:data?.message||"Tripo generation failed"},{status:response.status||502});return Response.json({taskId:data.data.task_id});
}

export async function GET(request:Request){
 const key=process.env.TRIPO_API_KEY;if(!key)return Response.json({error:"TRIPO_API_KEY is not configured"},{status:503});const taskId=new URL(request.url).searchParams.get("taskId");
 if(!taskId||!/^task_[A-Za-z0-9_-]+$/.test(taskId))return Response.json({error:"Invalid task"},{status:400});
 const response=await fetch(`${BASE}/tasks/${taskId}`,{headers:{Authorization:`Bearer ${key}`}});const data=await response.json();if(!response.ok||data?.code!==0)return Response.json({error:data?.message||"Could not query Tripo"},{status:response.status||502});const task=data.data;return Response.json({status:task.status,progress:task.progress||0,modelUrl:task.status==="success"?task.output?.model_url:null});
}
