export async function getCsrfToken(){
    const res = await fetch("/api/csrf");
    const data = await res.json();
    return data.token;

}