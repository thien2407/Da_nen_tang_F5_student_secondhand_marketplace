import {PrismaClient} from "@prisma/client";
import {withActor} from "../../db/withActor";
import {AiFailure} from "./timeout";

export function period(now=Date.now()){
  const date=new Date(now+7*3600000).toISOString().slice(0,10);
  return {date,resetAt:new Date(Date.parse(date+"T00:00:00+07:00")+86400000).toISOString()};
}
export async function reserve(db:PrismaClient,id:string,cap:number,first:boolean,signal:AbortSignal){
  const day=period().date;
  await withActor(db,id,async tx=>{
    signal.throwIfAborted();
    const rows=await tx.$queryRaw<{ok:boolean}[]>`SELECT public.vku_ai_reserve(${day}::date,${cap}::integer,${first}) AS ok`;
    signal.throwIfAborted();
    if(!rows[0]?.ok) throw new AiFailure(429);
  });
}
