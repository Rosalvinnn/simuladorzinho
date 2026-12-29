import { useEffect, useState } from "react";

export function useSaved(key, initial) {
    const [value, setValue] = useState(initial);
    const [loadedKey, setLoadedKey] = useState(null);

    useEffect(() => {
    let next = initial;
    try {
        const saved = localStorage.getItem(key);
        if (saved) next = { ...initial, ...JSON.parse(saved) };
    } catch {}
    setValue(next);
    setLoadedKey(key);
    }, [key]);

    const save = (next) => {
    setValue(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch {}
    };

    return [value, save, loadedKey === key];
}