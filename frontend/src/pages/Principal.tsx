import { Link, useNavigate } from "react-router-dom";
import Card from "../components/Card"
import { jwtDecode } from 'jwt-decode'
import { useState } from "react";
import "./Principal.css";
import MiniCard from "../components/MiniCard";
import { useQuery, useInfiniteQuery } from '@tanstack/react-query'
import Filtro from '../components/Filtro'
import { Loader } from "../components/Loader";
import "./Principal.redesign.css";

type ViewMode = "mini" | "card" | "lista" | "tabela";

const ELEMENTOS_ICONE = ["sangue", "morte", "conhecimento", "energia", "medo"];

// Ícones em public/icones/icone_<elemento>.png. "Varia" empilha os cinco e o CSS alterna entre eles.
function IconeElemento({ element }: { element?: string }) {
    const nome = element?.toLowerCase() ?? "";
    const icones = nome === "varia" ? ELEMENTOS_ICONE : [nome];

    return (
        <span className={`icone-elemento ${nome === "varia" ? "icone-varia" : ""}`} role="img" aria-label={element} title={element}>
            {icones.map((icone) => <img key={icone} src={`/icones/icone_${icone}.png`} alt="" />)}
        </span>
    );
}

function Principal() {
    const navigate = useNavigate();

    const token = localStorage.getItem("token");
    const userId = token ? (jwtDecode(token) as any)?.id : null;

    const { data: rituais, isLoading, isError: erroRituais } = useQuery({
        queryKey: ['rituais_aprovados'],
        queryFn: async () => {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/ritual`);
            if (!res.ok) throw new Error("Erro ao buscar rituais");
            return res.json();
        }
    })

    // Chave própria: o Perfil usa 'meus_rituais' esperando um array simples
    const { data: meus, isLoading: isLoadingMeus, isError: erroMeus, hasNextPage, fetchNextPage, isFetchingNextPage } = useInfiniteQuery({
        queryKey: ['meus_rituais', 'recentes', userId],
        enabled: !!userId,
        initialPageParam: 0,
        queryFn: async ({ pageParam }): Promise<{ rituais: any[]; total: number }> => {
            const limit = pageParam === 0 ? 30 : 20;
            const res = await fetch(`${import.meta.env.VITE_API_URL}/user/me/rituais?offset=${pageParam}&limit=${limit}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
            });
            if (!res.ok) throw new Error("Erro ao buscar seus rituais");
            const pagina = await res.json();
            // Um backend desatualizado responde 200 com `null` nesta rota; sem esta checagem a tela inteira quebra
            if (!Array.isArray(pagina?.rituais)) throw new Error("Resposta inválida ao buscar seus rituais");
            return pagina;
        },
        getNextPageParam: (ultima, paginas) => {
            const carregados = paginas.reduce((soma, p) => soma + p.rituais.length, 0);
            return ultima.rituais.length > 0 && carregados < ultima.total ? carregados : undefined;
        },
    })
    const meus_rituais = meus?.pages.flatMap(p => p.rituais);
    const totalMeus = meus?.pages.at(-1)?.total ?? 0;

    // "tabela" fica em chave própria para não mudar o que o Perfil lê em 'ListMode'
    const [viewMode, setViewMode] = useState<ViewMode>(
        localStorage.getItem('ListModeTabela') ? 'tabela' : localStorage.getItem('ListMode') as ViewMode || 'card'
    );
    const [rituaisFiltrados, setRituaisFiltrados] = useState<any[]>([]);
    const [filtroAberto, setFiltroAberto] = useState(false);

    function mudarModo(modo: string) {
        if (modo === "tabela") localStorage.setItem('ListModeTabela', '1');
        else localStorage.removeItem('ListModeTabela');
        setViewMode(modo as ViewMode);
    }

    const filtroProps = { rituais, setRituaisFiltrados, viewMode, setViewMode: mudarModo, modosPrincipal: true };

    return (
        <div className="title w-auto min-h-screen flex justify-around items-start p-8 gap-3 tela-principal">

            {/* Coluna lateral esquerda — oculta no mobile via CSS */}
            <div className="div_Lateral div_Lateral--filtro">
                <Filtro {...filtroProps} />
            </div>

            {/* Botão flutuante filtro — só mobile via CSS */}
            <button className="filtro-fab" onClick={() => setFiltroAberto(true)} aria-label="Abrir filtros">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
                </svg>
            </button>

            {/* Drawer filtros mobile — só mobile via CSS */}
            {filtroAberto && (
                <div className="filtro-drawer-overlay" onClick={() => setFiltroAberto(false)}>
                    <div className="filtro-drawer" onClick={e => e.stopPropagation()}>
                        <Filtro {...filtroProps} />
                    </div>
                </div>
            )}

            {/* Centro */}
            <div className="flex flex-col items-center gap-4 flex-1 coluna-centro">

                {/* Barra de ações — só mobile via CSS */}
                <div className="mobile-action-bar">
                    <button className="criar_ritual" onClick={() => navigate("/profile")}>Perfil</button>
                    <button className="criar_ritual" onClick={() => navigate("/rituais")}>+ Criar Ritual</button>
                    <div className="mobile-view-toggle">
                        <button className={`view-toggle-btn ${viewMode === "mini" ? "active" : ""}`} onClick={() => { localStorage.setItem('ListMode', "mini"); mudarModo("mini"); }}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="7" width="9" height="10" rx="1.5" /><line x1="15" y1="9" x2="21" y2="9" /><line x1="15" y1="12" x2="21" y2="12" /><line x1="15" y1="15" x2="21" y2="15" /></svg>
                            Mini
                        </button>
                        <button className={`view-toggle-btn ${viewMode === "card" ? "active" : ""}`} onClick={() => { localStorage.setItem('ListMode', "card"); mudarModo("card"); }}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="3" width="16" height="18" rx="2.5" /><rect x="7" y="6" width="10" height="6" rx="1.5" fill="currentColor" opacity={0.2} stroke="currentColor" strokeWidth={1.2} /><line x1="7" y1="15" x2="17" y2="15" /><line x1="7" y1="18" x2="12" y2="18" /></svg>
                            Card
                        </button>
                        <button className={`view-toggle-btn ${viewMode === "lista" ? "active" : ""}`} onClick={() => { localStorage.setItem('ListMode', "lista"); mudarModo("lista"); }}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinejoin="round"><rect x="3" y="4" width="18" height="7" rx="2" /><rect x="3" y="13" width="18" height="7" rx="2" /></svg>
                            Max
                        </button>
                        <button className={`view-toggle-btn ${viewMode === "tabela" ? "active" : ""}`} onClick={() => mudarModo("tabela")}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></svg>
                            Lista
                        </button>
                    </div>
                </div>

                {isLoading ? (
                    <div className="flex items-center justify-center w-full min-h-[400px]">
                        <Loader loading={true} size={500} />
                    </div>
                ) : erroRituais && !rituais ? (
                    <p className="estado-vazio">Não foi possível carregar os rituais.</p>
                ) : rituaisFiltrados.length === 0 ? (
                    <p className="estado-vazio">Nenhum ritual encontrado. Ajuste ou limpe os filtros.</p>
                ) : viewMode === "tabela" ? (
                    <div className="tabela-rituais">
                        <div className="linha-ritual linha-cabecalho" aria-hidden="true">
                            <span></span><span>Nome</span><span>Círculo</span><span>Execução</span><span>Alcance</span><span>Duração</span><span>Criador</span>
                        </div>
                        {rituaisFiltrados.map((ritual: any) => (
                            <Link key={ritual.id} to={`/ritual/${ritual.id}`} className={`linha-ritual elemento-${ritual.element?.toLowerCase()}`}>
                                <IconeElemento element={ritual.element} />
                                <span className="linha-nome" title={ritual.name}>{ritual.name}</span>
                                <span className="linha-circulo" title={`Círculo ${ritual.circle}`}>{ritual.circle}</span>
                                <span className="linha-info linha-exec" title={`Execução: ${ritual.exec}`}>{ritual.exec}</span>
                                <span className="linha-info linha-alcance" title={`Alcance: ${ritual.range}`}>{ritual.range}</span>
                                <span className="linha-info linha-duracao" title={`Duração: ${ritual.duration}`}>{ritual.duration}</span>
                                <span className="linha-autor" title={ritual.creator?.name}>Criado por: {ritual.creator?.name}</span>
                            </Link>
                        ))}
                    </div>
                ) : viewMode === "lista" ? (
                    <div className="flex flex-col gap-3 w-full max-w-4xl">
                        {rituaisFiltrados.map((ritual: any) => <Card key={ritual.id} ritual={ritual} viewMode="lista" criadoPor />)}
                    </div>
                ) : viewMode === "mini" ? (
                    <div className="grade-mini">
                        {rituaisFiltrados.map((ritual: any) => <Card key={ritual.id} ritual={ritual} viewMode="mini" criadoPor />)}
                    </div>
                ) : (
                    <div className="grade-cards">
                        {rituaisFiltrados.map((ritual: any) => <Card key={ritual.id} ritual={ritual} viewMode="card" />)}
                    </div>
                )}
            </div>

            {/* Coluna lateral direita — oculta no mobile via CSS */}
            <div className="div_Lateral div_Lateral--direita">
                <div className="div_criar_ritual">
                    <button className="criar_ritual" onClick={() => navigate("/rituais")}>+ Criar Ritual</button>
                </div>
                <h2 className="titulo-meus">Meus rituais <span>{totalMeus}</span></h2>
                <div className="lista-meus">
                    {isLoadingMeus ? (
                        <div className="flex items-center justify-center w-full min-h-[200px]">
                            <Loader loading={true} size={250} />
                        </div>
                    ) : (
                        meus_rituais?.map((ritual: any) => <MiniCard key={ritual.id} ritual={ritual} />)
                    )}
                    {erroMeus && <p className="estado-vazio">Não foi possível carregar seus rituais.</p>}
                    {hasNextPage && (
                        <button type="button" className="mostrar-mais" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
                            {isFetchingNextPage ? "Carregando…" : "Mostrar mais"}
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}

export default Principal;
