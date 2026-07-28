export function ConvertToLocal(datetimenow: Date) {
    const offset = datetimenow.getTimezoneOffset();
    const local = new Date(datetimenow.getTime() - offset * 60000);
    return local;
}

