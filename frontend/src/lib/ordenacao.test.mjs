import { test } from "node:test";
import assert from "node:assert/strict";
import { ordenarRituais } from "./ordenacao.ts";

const r = (id, name, circle, element, dia) => ({ id, name, circle, element, created_at: `2026-01-0${dia}T00:00:00Z` });
const lista = [
    r(1, "Bola", "2°", "Morte", 1),
    r(2, "Arco", "4°", "Sangue", 2),
    r(3, "Bola", "1°", "Varia", 3),
    r(4, "Água", "3°", "Energia", 4),
];
const ids = (modo, crescente) => ordenarRituais(lista, modo, crescente).map((x) => x.id);

test("cronológico preserva a ordem recebida e inverte", () => {
    assert.deepEqual(ids("cronologico", true), [1, 2, 3, 4]);
    assert.deepEqual(ids("cronologico", false), [4, 3, 2, 1]);
});
test("círculo", () => {
    assert.deepEqual(ids("circulo", true), [3, 1, 4, 2]);
    assert.deepEqual(ids("circulo", false), [2, 4, 1, 3]);
});
test("elemento", () => {
    assert.deepEqual(ids("elemento", true), [2, 4, 1, 3]);
    assert.deepEqual(ids("elemento", false), [3, 1, 4, 2]);
});
test("alfabético: título igual mantém o mais recente primeiro nas duas direções", () => {
    assert.deepEqual(ids("alfabetico", true), [4, 2, 3, 1]);
    assert.deepEqual(ids("alfabetico", false), [3, 1, 2, 4]);
});
test("não altera a lista original", () => assert.deepEqual(lista.map((x) => x.id), [1, 2, 3, 4]));
