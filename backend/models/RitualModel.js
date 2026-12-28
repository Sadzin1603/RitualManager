import 'dotenv/config'; 
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(process.env.SUPABASE_URL,process.env.SUPABASE_KEY)

export const create = async (file,ritual,status) => {
    let imageUrl=ritual.img;
    if(file){
        const date = Date.now()
        const { data, error } = await supabase.storage
        .from("imgs_rituais")
        .upload(`public/${date}${file.originalname}`, file.buffer);
        
        if (error) {
            return res.status(500).json(error);
        }
        
        const { data: publicUrlData } = await supabase.storage
        .from("imgs_rituais")
        .getPublicUrl(`public/${date}${file.originalname}`);
        
        imageUrl = publicUrlData.publicUrl;
    }
    
    const {data2,error2} = await supabase
                    .from('Rituais')
                    .insert({...ritual,img:imageUrl,status:status.status})
    
    return {"message":"Ritual criado"}
};

export const getAll = async (params) => {
    const query = supabase
        .from('Rituais')
        .select(`*,creator:Clients (id,name)`)
        .order('id')
    
    if (params) {    
        Object.entries(params).forEach(([key, value]) => {
            query.eq(key, value)
        })
    }
    const { data, error } = await query
                    
                    
    return {data,error}
};

// Uma pagina dos rituais do criador, do mais recente para o mais antigo, com o total existente
export const getPageByCreator = async (creator, offset, limit) => {
    const { data, error, count } = await supabase
        .from('Rituais')
        .select(`*,creator:Clients (id,name)`, { count: 'exact' })
        .eq('creator', creator)
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
        .range(offset, offset + limit - 1)

    if (error) throw new Error(error.message)
    return { rituais: data, total: count }
};

export const changeOne = async (id,status) => {
    const query = supabase
                    .from('Rituais')
                    .update({"status":status})
                    .eq("id",id)
        
    
    const {data,error} = await query
                    
                    
    return {data,error}
};
export const editOne = async (file,id,ritual) => {  
    if(file){
        const date = Date.now()
        const { data, error } = await supabase.storage
            .from("imgs_rituais")
            .upload(`public/${date}${file.originalname}`, file.buffer);

        if (error) {
            return res.status(500).json(error);
        }
        const { data: publicUrlData } = supabase
            .storage
            .from("fotos_rituais")
            .getPublicUrl(`public/${date}${file.originalname}`);

        const imageUrl = publicUrlData.publicUrl;
        ritual.img = imageUrl
    }
    const query = supabase
                    .from('Rituais')
                    .update(ritual)
                    .eq("id",id)
        
    
    const {data2,error2} = await query
                    
                    
    return {data2,error2}
};



export const deleteOne = async (id) => {
    const {data,error} = await supabase
                    .from("Rituais")
                    .delete()
                    .eq('id',id)

    return {"message":"ok"}
}