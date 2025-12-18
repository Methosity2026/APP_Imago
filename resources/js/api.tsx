import axios from "axios";
import { resolve } from "path";

const endpoint = `${window.location.protocol}//${window.location.host}`;

export async function apiCall(method: any, path: any, payload: any){

    return new Promise((resolve, reject)=>{

    const isGet = typeof method === "string" && method.toLowerCase() === "get";
    let data = isGet ? undefined : JSON.stringify(payload ?? {});

    let config = {
        method: method,
        maxBodyLength: Infinity,
        url: `${endpoint}/api${path}`,
        headers: {
            'AUTH': import.meta.env.VITE_IMAGO_AUTH_HEADER || '',
            'Content-Type': 'application/json',
        },
        params: isGet ? payload : undefined,
        data: data,
    };

    axios
        .request(config)
        .then((response) => {
            resolve(response);
        })
        .catch((error) => {
            reject(error);
        });
    });

}