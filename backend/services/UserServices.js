import {findById,changeById,deleteById} from '../models/UserModel.js'
import {getAll, getPageByCreator} from '../models/RitualModel.js'
import {getFavoritesByUserId} from '../models/FavoriteModel.js'

export const getById = async ( id ) => {
    if (!id) {
        throw new Error("Missing fields");
    }

    return await findById( id );
};

export const changeOne = async (id,user) => {
    if(!id || !user){
        throw new Error("Missing fields")
    }

    return await changeById(id,user)
}

export const deleteOne = async (id) => {
    if(!id){
        throw new Error("Missing fields");
    }

    return await deleteById(id)
}

export const getRituais = async (id) => {
    if(!id){
        throw new Error("Missing fields");
    }
    const {data,error} = await getAll({creator:id})
    return await data;
}

export const getMeusRituais = async (userId, offset, limit) => {
    if (!userId) {
        throw new Error("Missing fields");
    }
    const inicio = Math.max(Number.parseInt(offset, 10) || 0, 0)
    const tamanho = Math.min(Math.max(Number.parseInt(limit, 10) || 30, 1), 50)
    return await getPageByCreator(userId, inicio, tamanho)
}

export const getRituaisFavorites = async (id) => {
    if(!id){
        throw new Error("Missing fields");
    }

    return await getFavoritesByUserId(id)
}