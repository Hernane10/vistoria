import { useState, useRef, useEffect, useCallback, createContext, useContext } from "react";
import {
  Plus, ChevronDown, ChevronRight, ChevronLeft, Camera, Trash2, AlertTriangle,
  FileText, ArrowLeft, Search, Building2, Calendar, Printer,
  X, CheckCircle2, ClipboardList, Layers, MapPin, Lock, Unlock,
  PenLine, RotateCcw, Cloud, CloudOff, Loader2, Gauge, KeyRound, Flame, Droplet, Zap, Info, EyeOff, Eye,
  Upload, ImagePlus, Wand2, Trash, Sun, Moon, Mic, MicOff, Video, Music, Play, Pause, HelpCircle, Navigation,
  Pencil, Eraser, Share2, QrCode, GitCompare, Hash, Check, Target, Database
} from "lucide-react";

// ============================================
// IMPORTAÇÕES DO SUPABASE E REACT QUERY
// ============================================
import { useSupabase } from "./hooks/useSupabase";
import { uploadMultipleToSupabase } from "./lib/storage/upload";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from './lib/supabaseClient';

// ============================================
// IMPORTAÇÕES DO BACKUP
// ============================================
import { useBackup } from './hooks/useBackup';
import { BackupModal } from './components/BackupModal';
import { BackupButton } from './components/BackupButton';

const LightboxContext = createContext(() => {});

// ============================================
// VERIFICAR VARIÁVEIS DE AMBIENTE
// ============================================
console.log("🔍 URL do Supabase:", import.meta.env.VITE_SUPABASE_URL);
console.log("🔍 Chave do Supabase:", import.meta.env.VITE_SUPABASE_ANON_KEY);

// ============================================
// CONSTANTES
// ============================================
const TEMPLATES = {
  "Sala de Estar": ["Teto", "Parede", "Piso", "Rodapé", "Porta", "Janela", "Tomadas", "Interruptores", "Iluminação", "Quadro de luz"],
  "Cozinha": ["Teto", "Parede", "Piso", "Rodapé", "Porta", "Janela", "Tomadas", "Iluminação", "Pia", "Gabinete", "Azulejo", "Exaustor/Coifa", "Ponto de gás", "Ponto de água", "Eletrodomésticos"],
  "Quarto": ["Piso", "Paredes", "Teto", "Janelas", "Portas", "Armário embutido"],
  "Banheiro": ["Teto", "Parede", "Piso", "Rodapé", "Porta", "Janela", "Tomadas", "Iluminação", "Vaso sanitário", "Pia/bancada", "Box", "Registros", "Ralos", "Azulejo", "Espelho", "Ventilação"],
  "Lavabo": ["Teto", "Parede", "Piso", "Porta", "Tomadas", "Iluminação", "Vaso sanitário", "Pia", "Registros", "Azulejo"],
  "Área de Serviço": ["Teto", "Parede", "Piso", "Tomadas", "Iluminação", "Tanque", "Ponto de água", "Ponto de esgoto", "Eletrodomésticos"],
  "Corredor/Hall": ["Teto", "Parede", "Piso", "Rodapé", "Iluminação", "Tomadas"],
  "Garagem": ["Piso", "Portão", "Teto/Cobertura", "Iluminação", "Tomadas", "Estrutura"],
  "Área Externa": ["Piso", "Muros", "Portão", "Jardim", "Garagem"],
};

const ESTADOS = ["Novo", "Bom", "Regular", "Ruim", "Péssimo"];

// ============================================
// DETALHES_CONFIG (COMPLETO)
// ============================================

const DETALHES_CONFIG = {
  revestimento: {
    label: "Detalhes Revestimento",
    options: [
      "Azulejo", "Cerâmica", "Pintura", "Gesso", "Drywall", 
      "Revestimento Vinílico", "Madeira", "Ladrilho", "Pedra", 
      "Tinta Epóxi", "Papel de Parede", "Textura", "Pastilha", 
      "Painel de Gesso", "Pedra Natural", "Porcelanato", "Não se aplica"
    ]
  },
  material: {
    label: "Detalhes Material",
    options: [
      "Porcelanato", "Cerâmica", "Vinílico", "Madeira", "Laminado",
      "Mármore", "Granito", "Cimento Queimado", "Bretanha", "Piso de Tábua",
      "Inox", "Silestone", "Acrílico", "Vidro", "Compósito", 
      "Madeira Tratada", "Polímero", "MDF", "Fórmica", "Aço",
      "Louça", "Ferro", "Alumínio", "PVC", "Concreto"
    ]
  },
  pintura: {
    label: "Detalhes Pintura",
    options: [
      "Pintura Acrílica", "Pintura Lavável", "Pintura Esmalte Sintético",
      "Pintura Efeito Texturizado", "Pintura Antimofo", "Pintura Fosca",
      "Pintura Semi-Brilho", "Pintura Brilhante", "Pintura a Spray",
      "Pintura em Camadas", "Látex", "Epóxi", "Ecológica", "Verniz",
      "Não se aplica"
    ]
  },
  acabamento: {
    label: "Detalhes Acabamento",
    options: [
      "Liso", "Texturizado", "Com Revestimento", "Com Azulejos",
      "Com Painéis", "Acabamento em Gesso", "Fosco", "Brilhante",
      "Semi-Brilho", "Com Grafiato", "Polido", "Encerado",
      "Anodizado", "Cromado", "Vitrificado", "Rústico", "Não se aplica"
    ]
  },
  estado: {
    label: "Detalhes Estado",
    options: [
      "Novo", "Recentemente Pintado", "Bom", "Regular",
      "Precisa de Retoque", "Desgastado", "Descascando",
      "Manchado", "Com Bolhas", "Sucateado", "Trincas",
      "Infiltração", "Mofo", "Riscos", "Amassado", "Enferrujado",
      "Arranhado", "Soltando", "Quinado"
    ]
  },
  funcionamento: {
    label: "Detalhes Funcionamento",
    options: [
      "Perfeito", "Ok", "Com defeito", "Não testado",
      "Rangendo", "Desalinhado", "Não abre", "Não fecha",
      "Fechando com folga", "Trincando", "Vazando", "Entupido",
      "Queimado", "Soltando", "Sem energia", "Precisa de reparo"
    ]
  },
  funcionamentoPia: {
    label: "Detalhes Funcionamento",
    options: [
      "Com Torneira Manual", "Com Torneira Monocomando",
      "Com Misturador", "Com Água Quente e Fria",
      "Com Disposer", "Com Dreno", "Com Acessórios de Apoio",
      "Com Coletor de Resíduos", "Sem Dreno", "Ok",
      "Vazando", "Entupido", "Com defeito"
    ]
  },
  cor: {
    label: "Detalhes Cor",
    options: [
      "Branco", "Cinza", "Preto", "Bege", "Inox",
      "Verde", "Azul", "Vermelho", "Amarelo", "Creme",
      "Marrom", "Madeira", "Off-white", "Palha",
      "Prata", "Dourado", "Cromado", "Terracota", "Personalizada"
    ]
  },
  marca: {
    label: "Detalhes Marca",
    options: [
      "Blukit", "Deca", "Docol", "Franke", "Kitchens",
      "Inoxtor", "Prazi", "Sodimac", "Rocca", "Marmorite",
      "Tramontina", "Lorenzetti", "Eliane", "Portinari",
      "Hydra", "Fábrica", "Bosch", "Eletrolux", "Brastemp",
      "Consul", "LG", "Samsung", "Schneider", "Legrand",
      "Pial", "Siemens", "Outra", "Não informado"
    ]
  },
  tipo: {
    label: "Detalhes Tipo",
    options: [
      "Tomada 2P", "Tomada 3P", "Tomada Universal",
      "Interruptor Simples", "Interruptor Duplo",
      "Interruptor 3 Vias", "Dimmer", "Luminária",
      "Plafon", "Spot", "LED", "Fluorescente",
      "Incandescente", "Embutir", "Sobrepor", "Não se aplica"
    ]
  },
  sanca: {
    label: "Detalhes Sanca",
    options: [
      "Sanca de Gesso", "Sanca de Isopor", "Sanca de PVC",
      "Sanca Iluminada", "Sanca com Nicho", "Sanca Rebaixada",
      "Sanca com LED Embutido", "Sanca Decorativa",
      "Sanca com Acabamento em Madeira", "Não se aplica"
    ]
  },
  materialCozinha: {
    label: "Detalhes Material",
    options: [
      "Inox", "Granito", "Mármore", "Silestone", "Acrílico",
      "Cerâmica", "Vidro", "Compósito", "Madeira Tratada",
      "Polímero", "Fórmica", "Laminado", "Aço", "Cobre",
      "Não se aplica"
    ]
  },
  piso: {
    label: "Detalhes Piso",
    options: [
      "Porcelanato", "Cerâmica", "Vinílico", "Madeira", "Laminado",
      "Mármore", "Granito", "Cimento Queimado", "Bretanha",
      "Piso de Tábua", "Taco", "Carpete", "Pedra Natural",
      "Piso Tátil", "Borracha", "Cimentício", "Não se aplica"
    ]
  },
  revestimentoParede: {
    label: "Detalhes Revestimento",
    options: [
      "Gesso", "Drywall", "PVC", "Madeira", "Laminado",
      "Metálico", "Tegola", "Revestimento Termoacústico",
      "Tecido", "Pintura", "Azulejo", "Cerâmica",
      "Papel de Parede", "Textura", "Pedra Natural", "Não se aplica"
    ]
  },
  portaJanela: {
    label: "Detalhes Porta/Janela",
    options: [
      "Madeira", "Alumínio", "PVC", "Aço", "Vidro Temperado",
      "Ferro", "MDF", "Compensado", "Veneziana", "Blindex",
      "Com Vedação", "Sem Vedação", "Sistema de Fechamento",
      "Não se aplica"
    ]
  },
  estrutura: {
    label: "Detalhes Estrutura",
    options: [
      "Concreto", "Alvenaria", "Madeira", "Metal",
      "Vidro", "Cerâmica", "Pedra", "Aço", "Ferro",
      "Estrutura Mista", "Pré-moldada", "Não se aplica"
    ]
  }
};

// ============================================
// ITEM_CAMPOS_CONFIG (COMPLETO)
// ============================================

const ITEM_CAMPOS_CONFIG = {
  parede: {
    campos: [
      { key: "revestimento", label: "Revestimento", categoria: "revestimentoParede" },
      { key: "pintura", label: "Pintura", categoria: "pintura" },
      { key: "acabamento", label: "Acabamento", categoria: "acabamento" },
      { key: "cor", label: "Cor", categoria: "cor" },
      { key: "estado", label: "Estado", categoria: "estado" }
    ],
    temQuantidade: false
  },
  teto: {
    campos: [
      { key: "revestimento", label: "Revestimento", categoria: "revestimentoParede" },
      { key: "sanca", label: "Sanca", categoria: "sanca" },
      { key: "pintura", label: "Pintura", categoria: "pintura" },
      { key: "acabamento", label: "Acabamento", categoria: "acabamento" },
      { key: "cor", label: "Cor", categoria: "cor" },
      { key: "estado", label: "Estado", categoria: "estado" }
    ],
    temQuantidade: false
  },
  piso: {
    campos: [
      { key: "tipo", label: "Tipo de piso", categoria: "piso" },
      { key: "acabamento", label: "Acabamento", categoria: "acabamento" },
      { key: "cor", label: "Cor", categoria: "cor" },
      { key: "estado", label: "Estado", categoria: "estado" },
      { key: "marca", label: "Marca", categoria: "marca" }
    ],
    temQuantidade: false
  },
  portaJanela: {
    campos: [
      { key: "material", label: "Material", categoria: "portaJanela" },
      { key: "funcionamento", label: "Funcionamento", categoria: "funcionamento" },
      { key: "cor", label: "Cor", categoria: "cor" },
      { key: "estado", label: "Estado", categoria: "estado" }
    ],
    temQuantidade: true,
    quantidadeLabel: "Quantidade"
  },
  eletrica: {
    campos: [
      { key: "tipo", label: "Tipo", categoria: "tipo" },
      { key: "funcionamento", label: "Funcionamento", categoria: "funcionamento" },
      { key: "cor", label: "Cor", categoria: "cor" },
      { key: "marca", label: "Marca", categoria: "marca" }
    ],
    temQuantidade: true,
    quantidadeLabel: "Quantidade"
  },
  cozinha: {
    campos: [
      { key: "material", label: "Material", categoria: "materialCozinha" },
      { key: "acabamento", label: "Acabamento", categoria: "acabamento" },
      { key: "cor", label: "Cor", categoria: "cor" },
      { key: "estado", label: "Estado", categoria: "estado" }
    ],
    temQuantidade: false
  },
  pia: {
    campos: [
      { key: "material", label: "Material", categoria: "materialCozinha" },
      { key: "acabamento", label: "Acabamento", categoria: "acabamento" },
      { key: "cor", label: "Cor", categoria: "cor" },
      { key: "estado", label: "Estado", categoria: "estado" },
      { key: "funcionamento", label: "Funcionamento", categoria: "funcionamentoPia" }
    ],
    temQuantidade: false
  },
  banheiro: {
    campos: [
      { key: "material", label: "Material", categoria: "material" },
      { key: "acabamento", label: "Acabamento", categoria: "acabamento" },
      { key: "funcionamento", label: "Funcionamento", categoria: "funcionamento" },
      { key: "cor", label: "Cor", categoria: "cor" }
    ],
    temQuantidade: false
  },
  externa: {
    campos: [
      { key: "material", label: "Material", categoria: "estrutura" },
      { key: "acabamento", label: "Acabamento", categoria: "acabamento" },
      { key: "cor", label: "Cor", categoria: "cor" },
      { key: "estado", label: "Estado", categoria: "estado" }
    ],
    temQuantidade: false
  },
  default: {
    campos: [
      { key: "material", label: "Material", categoria: "material" },
      { key: "acabamento", label: "Acabamento", categoria: "acabamento" },
      { key: "cor", label: "Cor", categoria: "cor" },
      { key: "estado", label: "Estado", categoria: "estado" }
    ],
    temQuantidade: false
  }
};

function getItemConfig(itemNome) {
  const nome = itemNome.toLowerCase();
  
  if (nome.includes("teto") || nome.includes("forro")) {
    return ITEM_CAMPOS_CONFIG.teto;
  }
  if (nome.includes("parede") || nome.includes("azulejo") || nome.includes("revestimento")) {
    return ITEM_CAMPOS_CONFIG.parede;
  }
  if (nome.includes("piso") || nome.includes("assoalho") || nome.includes("carpete")) {
    return ITEM_CAMPOS_CONFIG.piso;
  }
  if (nome.includes("porta") || nome.includes("janela") || nome.includes("esquadria") || nome.includes("vidro")) {
    return ITEM_CAMPOS_CONFIG.portaJanela;
  }
  if (nome.includes("tomada") || nome.includes("interruptor") || nome.includes("ilumina") || 
      nome.includes("lampada") || nome.includes("luminaria") || nome.includes("lâmpada")) {
    return ITEM_CAMPOS_CONFIG.eletrica;
  }
  if (nome.includes("pia") || nome.includes("bancada") || nome.includes("gabinete") || 
      nome.includes("coifa") || nome.includes("exaustor")) {
    return ITEM_CAMPOS_CONFIG.pia;
  }
  if (nome.includes("vaso") || nome.includes("box") || nome.includes("registro") || 
      nome.includes("chuveiro") || nome.includes("torneira") || nome.includes("sanitário")) {
    return ITEM_CAMPOS_CONFIG.banheiro;
  }
  if (nome.includes("muro") || nome.includes("portão") || nome.includes("jardim") || 
      nome.includes("calçada") || nome.includes("pátio") || nome.includes("área externa")) {
    return ITEM_CAMPOS_CONFIG.externa;
  }
  
  return ITEM_CAMPOS_CONFIG.default;
}

// ============================================
// CHAVE_TIPOS E PROPERTY_MODELS
// ============================================

const CHAVE_TIPOS = [
  { key: "entrada", label: "Chave de entrada" },
  { key: "garagem", label: "Garagem" },
  { key: "controle", label: "Controle" },
  { key: "tags", label: "Tags" },
];

const PROPERTY_MODELS = {
  Kitnet: {
    label: "Kitnet",
    descricao: "Ambiente integrado, ideal para vistorias rápidas de imóveis compactos.",
    ambientes: {
      "Ambiente Integrado (Sala/Quarto)": ["Teto", "Parede", "Piso", "Rodapé", "Porta", "Janela", "Tomadas", "Iluminação", "Armário embutido"],
      "Cozinha": TEMPLATES["Cozinha"],
      "Banheiro": TEMPLATES["Banheiro"],
    },
  },
  Casa: {
    label: "Casa",
    descricao: "Modelo completo com área externa, ideal para casas térreas ou sobrados.",
    ambientes: {
      "Sala de Estar": TEMPLATES["Sala de Estar"],
      "Cozinha": TEMPLATES["Cozinha"],
      "Quarto 1": TEMPLATES["Quarto"],
      "Quarto 2": TEMPLATES["Quarto"],
      "Banheiro": TEMPLATES["Banheiro"],
      "Lavabo": TEMPLATES["Lavabo"],
      "Área de Serviço": TEMPLATES["Área de Serviço"],
      "Corredor/Hall": TEMPLATES["Corredor/Hall"],
      "Área Externa": TEMPLATES["Área Externa"],
    },
  },
  Apartamento: {
    label: "Apartamento",
    descricao: "Modelo padrão para apartamentos residenciais.",
    ambientes: {
      "Sala de Estar": TEMPLATES["Sala de Estar"],
      "Cozinha": TEMPLATES["Cozinha"],
      "Quarto 1": TEMPLATES["Quarto"],
      "Banheiro": TEMPLATES["Banheiro"],
      "Área de Serviço": TEMPLATES["Área de Serviço"],
      "Corredor/Hall": TEMPLATES["Corredor/Hall"],
    },
  },
  Comercial: {
    label: "Comercial",
    descricao: "Modelo para salas comerciais, escritórios e lojas.",
    ambientes: {
      "Recepção": ["Teto", "Parede", "Piso", "Porta", "Iluminação", "Tomadas"],
      "Sala Principal": ["Teto", "Parede", "Piso", "Janela", "Iluminação", "Tomadas", "Ar-condicionado"],
      "Banheiro": TEMPLATES["Banheiro"],
      "Copa/Kitchenette": ["Piso", "Pia", "Bancada", "Tomadas", "Iluminação"],
      "Depósito": ["Piso", "Parede", "Teto", "Iluminação", "Prateleiras"],
    },
  },
};
// ============================================
// FUNÇÕES UTILITÁRIAS
// ============================================

const uid = () => Math.random().toString(36).slice(2, 10);

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function fmtDate(iso) {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function fmtDateTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d)) return "";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  return `${dd}/${mm}/${yy} ${hh}:${mi}`;
}

function enderecoCompleto(imovel) {
  if (!imovel) return "";
  const linha1 = [imovel.endereco, imovel.numero && `nº ${imovel.numero}`].filter(Boolean).join(", ");
  const linha2 = [imovel.bairro, imovel.cidade, imovel.estado].filter(Boolean).join(" - ");
  const comp = imovel.complemento ? ` (${imovel.complemento})` : "";
  return [linha1, linha2].filter(Boolean).join(" - ") + comp;
}

function fileToDataURL(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

function mediaTypeOf(file) {
  if (file.type.startsWith("video/")) return "video";
  if (file.type.startsWith("audio/")) return "audio";
  return "image";
}

async function filesToPhotos(files) {
  const urls = await Promise.all(files.map(fileToDataURL));
  const now = new Date().toISOString();
  return urls.map((src, i) => ({ src, date: now, type: mediaTypeOf(files[i]), marcas: [] }));
}

function makeItem(nome) {
  const config = getItemConfig(nome);
  const campos = {};
  config.campos.forEach(f => { campos[f.key] = ""; });
  return {
    id: uid(),
    nome,
    estado: "Bom",
    semTeste: false,
    observacoes: "",
    temDano: false,
    descricaoDano: "",
    fotos: [],
    campos,
    quantidade: ""
  };
}

function makeAmbiente(nome, itensNomes = []) {
  return { id: uid(), nome, itens: itensNomes.map(makeItem) };
}

function ambientesFromModel(modelKeyOrObj) {
  const model = typeof modelKeyOrObj === "string" ? PROPERTY_MODELS[modelKeyOrObj] : modelKeyOrObj;
  if (!model || !model.ambientes) return [];
  return Object.entries(model.ambientes).map(([nome, itens]) => makeAmbiente(nome, itens));
}

function emptyMedidor(opcional = false, unidadePadrao = "") {
  return { ativo: !opcional, numero: "", leitura: "", unidade: unidadePadrao, concessionaria: "", marca: "", observacoes: "", fotos: [] };
}

function emptyChave() {
  return { quantidade: "", observacoes: "", fotos: [] };
}

function buildExampleInspection() {
  const ambientes = ambientesFromModel("Apartamento");
  return {
    tipo: "Entrada",
    dataVistoria: todayISO(),
    vistoriador: "Vistoriador Exemplo",
    mobiliario: "Mobiliado",
    capaFoto: null,
    ambientes,
    imovel: {
      cep: "01310-100",
      endereco: "Avenida Paulista",
      numero: "1000",
      bairro: "Bela Vista",
      cidade: "São Paulo",
      estado: "SP",
      complemento: "Apto 52",
      metragem: "68 m²",
      proprietario: "Maria Souza",
      inquilino: "João Pereira",
      tipoImovel: "Apartamento",
    },
    medidores: {
      agua: { ativo: true, numero: "883421", leitura: "1245", unidade: "m³", marca: "Hidrômetro municipal", observacoes: "Leitura registrada no início da vistoria.", fotos: [] },
      energia: { ativo: true, numero: "55219087", leitura: "08234", unidade: "kWh", marca: "Concessionária local", observacoes: "", fotos: [] },
      gas: { ativo: false, numero: "", leitura: "", unidade: "", marca: "", observacoes: "", fotos: [] },
    },
    chaves: {
      entrada: { quantidade: "2", observacoes: "Chaves tetra" },
      garagem: { quantidade: "1", observacoes: "" },
      controle: { quantidade: "1", observacoes: "Controle do portão da garagem" },
      tags: { quantidade: "2", observacoes: "Tags de acesso à portaria" },
      outras: [],
    },
    status: "Em andamento",
    parecerTecnico: "",
    anexosParecer: [],
  };
}

function compressImage(file, maxWidth = 1200, maxHeight = 1200, quality = 0.7) {
  return new Promise((resolve) => {
    if (!file || !file.type || !file.type.startsWith('image/')) {
      resolve(file);
      return;
    }
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        try {
          const img = new Image();
          img.src = event.target.result;
          img.onload = () => {
            try {
              const canvas = document.createElement('canvas');
              let width = img.width || 100;
              let height = img.height || 100;
              if (width > height) {
                if (width > maxWidth) {
                  height = Math.round(height * (maxWidth / width));
                  width = maxWidth;
                }
              } else {
                if (height > maxHeight) {
                  width = Math.round(width * (maxHeight / height));
                  height = maxHeight;
                }
              }
              canvas.width = width || 100;
              canvas.height = height || 100;
              const ctx = canvas.getContext('2d');
              ctx.drawImage(img, 0, 0, width || 100, height || 100);
              canvas.toBlob((blob) => {
                if (!blob) { resolve(file); return; }
                const compressedFile = new File([blob], file.name.replace(/\.[^.]+$/, '.jpg') || 'image.jpg', {
                  type: 'image/jpeg',
                  lastModified: Date.now(),
                });
                resolve(compressedFile);
              }, 'image/jpeg', quality);
            } catch (err) { resolve(file); }
          };
          img.onerror = () => resolve(file);
        } catch (err) { resolve(file); }
      };
      reader.onerror = () => resolve(file);
    } catch (err) { resolve(file); }
  });
}

// ============================================
// COMPONENTE: MediaPicker (COM GRAVAÇÃO DE VÍDEO)
// ============================================

function MediaPicker({ onAdd, multiple = true, small = false }) {
  const cameraRef = useRef(null);
  const galleryRef = useRef(null);
  const videoCameraRef = useRef(null);
  const videoUploadRef = useRef(null);

  async function handlePick(e) {
    const files = Array.from(e.target.files || []);
    if (files.length) await onAdd(files);
    e.target.value = "";
  }

  const btnClass = small
    ? "btn-ghost rounded-xl flex flex-col items-center justify-center gap-0.5"
    : "btn-ghost rounded-2xl flex items-center justify-center gap-1.5 text-xs px-3 py-2.5";
  const size = small ? { width: 60, height: 60 } : undefined;
  const label = (txt) => (small ? <span className="text-[9px] text-center leading-tight">{txt}</span> : <span>{txt}</span>);

  // Função para abrir seletor de arquivos de vídeo
  const openVideoUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'video/*';
    input.multiple = multiple;
    input.onchange = (e) => handlePick(e);
    input.click();
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2 flex-wrap">
        {/* Tirar foto */}
        <button type="button" onClick={() => cameraRef.current?.click()} className={btnClass} style={size}>
          <Camera size={small ? 16 : 14} />
          {label("Tirar foto")}
        </button>

        {/* Enviar imagem */}
        <button type="button" onClick={() => galleryRef.current?.click()} className={btnClass} style={size}>
          <Upload size={small ? 16 : 14} />
          {label("Enviar imagem")}
        </button>

        {/* GRAVAR VÍDEO - NOVO! */}
        <button type="button" onClick={() => videoCameraRef.current?.click()} className={btnClass} style={size}>
          <Video size={small ? 16 : 14} />
          {label("Gravar vídeo")}
        </button>

        {/* Enviar vídeo - NOVO! */}
        <button type="button" onClick={openVideoUpload} className={btnClass} style={size}>
          <Video size={small ? 16 : 14} />
          {label("Enviar vídeo")}
        </button>
      </div>

      <input ref={cameraRef} type="file" accept="image/*" capture="environment" multiple={multiple} className="hidden" onChange={handlePick} />
      <input ref={galleryRef} type="file" accept="image/*" multiple={multiple} className="hidden" onChange={handlePick} />
      <input ref={videoCameraRef} type="file" accept="video/*" capture="environment" multiple={multiple} className="hidden" onChange={handlePick} />
      <input ref={videoUploadRef} type="file" accept="video/*" multiple={multiple} className="hidden" onChange={handlePick} />
    </div>
  );
}

function PhotoPicker(props) {
  return <MediaPicker {...props} />;
}

// ============================================
// COMPONENTE: Lightbox
// ============================================

function Lightbox({ src, onClose, fotoDate }) {
  if (!src) return null;
  return (
    <div
      className="no-print"
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, background: "rgba(10,11,16,0.92)", zIndex: 1000,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24, cursor: "zoom-out",
      }}
    >
      <button
        onClick={onClose}
        style={{ position: "absolute", top: 18, right: 18, width: 36, height: 36, borderRadius: 999, background: "rgba(255,255,255,0.12)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}
      >
        <X size={18} />
      </button>
      <img src={src} alt="" style={{ maxWidth: "94vw", maxHeight: "80vh", objectFit: "contain", borderRadius: 8 }} onClick={(e) => e.stopPropagation()} />
      {fotoDate && (
        <p className="text-xs mt-3" style={{ color: "rgba(255,255,255,0.6)", fontFamily: "monospace" }}>
          {fotoDate}
        </p>
      )}
    </div>
  );
}

// ============================================
// COMPONENTE: PhotoThumb
// ============================================

function PhotoThumb({ foto, size = 60, onRemove }) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const type = foto?.type || "image";
  if (!foto) return null;

  if (type === "video") {
    return (
      <div className="photo-thumb" style={{ width: size, height: size, background: "#000" }}>
        <video src={foto.src} className="w-full h-full object-cover cursor-pointer" onClick={() => setLightboxOpen(true)} muted />
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <Play size={size > 70 ? 22 : 16} color="#fff" fill="#fff" style={{ opacity: 0.85 }} />
        </div>
        {foto.date && <span className="photo-date">{fmtDateTime(foto.date).split(" ")[0]}</span>}
        {onRemove && (
          <button onClick={(e) => { e.stopPropagation(); onRemove(); }} className="absolute top-0.5 right-0.5 rounded-full bg-black/60 text-white flex items-center justify-center" style={{ width: 16, height: 16 }}>
            <X size={10} />
          </button>
        )}
        {lightboxOpen && (
          <Lightbox src={foto.src} onClose={() => setLightboxOpen(false)} fotoDate={foto.date ? fmtDateTime(foto.date) : null} />
        )}
      </div>
    );
  }

  return (
    <div className="photo-thumb" style={{ width: size, height: size }}>
      <img src={foto.src} alt="" className="w-full h-full object-cover cursor-pointer" onClick={() => setLightboxOpen(true)} />
      {foto.date && <span className="photo-date">{fmtDateTime(foto.date).split(" ")[0]}</span>}
      {onRemove && (
        <button onClick={(e) => { e.stopPropagation(); onRemove(); }} className="absolute top-0.5 right-0.5 rounded-full bg-black/60 text-white flex items-center justify-center" style={{ width: 16, height: 16 }}>
          <X size={10} />
        </button>
      )}
      {lightboxOpen && (
        <Lightbox src={foto.src} onClose={() => setLightboxOpen(false)} fotoDate={foto.date ? fmtDateTime(foto.date) : null} />
      )}
    </div>
  );
}

// ============================================
// COMPONENTE: TextAreaSimples
// ============================================

function TextAreaSimples({ value, onChange, placeholder, rows = 2, disabled, className = "", style }) {
  return (
    <div className="relative">
      <textarea
        disabled={disabled}
        className={`textarea w-full text-sm ${className}`}
        style={{ ...style }}
        rows={rows}
        placeholder={placeholder}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

// ============================================
// COMPONENTE: DetalhesSelector
// ============================================

function DetalhesSelector({ categoria, selected = [], onChange, locked, label, placeholder }) {
  const [novoDetalhe, setNovoDetalhe] = useState("");
  const [mostrarInput, setMostrarInput] = useState(false);
  const [open, setOpen] = useState(false);
  const config = DETALHES_CONFIG[categoria];
  const opcoes = config?.options || [];

  function toggleDetalhe(detalhe) {
    if (locked) return;
    const novoSelected = selected.includes(detalhe) ? selected.filter(d => d !== detalhe) : [...selected, detalhe];
    onChange(novoSelected);
  }

  function adicionarDetalhe() {
    if (locked || !novoDetalhe.trim()) return;
    const detalhe = novoDetalhe.trim();
    if (!selected.includes(detalhe)) {
      onChange([...selected, detalhe]);
    }
    setNovoDetalhe("");
    setMostrarInput(false);
  }

  return (
    <div className="mb-3 rounded-xl" style={{ background: "var(--card-alt)", border: "1px solid var(--line)", borderRadius: "12px", overflow: "hidden" }}>
      <div className="flex items-center justify-between p-3 cursor-pointer hover:bg-white/5 transition-colors" onClick={() => setOpen(!open)}>
        <div className="flex items-center gap-2">
          {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          <p className="text-sm font-bold" style={{ color: "#D4A13A", fontSize: "14px", letterSpacing: "0.02em", textTransform: "uppercase", display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ display: "inline-block", width: "3px", height: "16px", background: "#D4A13A", borderRadius: "2px" }}></span>
            {config?.label || label || "Detalhes"}
          </p>
          {selected.length > 0 && (
            <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "var(--accent)", color: "#F3E4E7" }}>
              {selected.length}
            </span>
          )}
        </div>
        {!locked && (
          <button onClick={(e) => { e.stopPropagation(); setMostrarInput(!mostrarInput); }} className="btn-ghost rounded-full px-3 py-1 text-xs flex items-center gap-1" style={{ borderColor: "#D4A13A", color: "#D4A13A", fontWeight: "600" }}>
            <Plus size={12} /> Adicionar
          </button>
        )}
      </div>
      {open && (
        <div className="p-3 pt-0">
          {mostrarInput && !locked && (
            <div className="flex items-center gap-2 mb-3">
              <input className="input flex-1 px-4 py-2 text-sm" placeholder={placeholder || "Informe a descrição do detalhe"} value={novoDetalhe} onChange={(e) => setNovoDetalhe(e.target.value)} onKeyDown={(e) => e.key === "Enter" && adicionarDetalhe()} />
              <button onClick={adicionarDetalhe} disabled={!novoDetalhe.trim()} className="btn-primary rounded-full px-4 py-2 text-sm">Adicionar</button>
              <button onClick={() => { setMostrarInput(false); setNovoDetalhe(""); }} className="btn-ghost rounded-full p-2"><X size={14} /></button>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            {opcoes.map((detalhe) => (
              <button key={detalhe} onClick={() => toggleDetalhe(detalhe)} disabled={locked} className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all ${selected.includes(detalhe) ? "btn-primary" : "btn-ghost"}`} style={{ ...(selected.includes(detalhe) && { background: "var(--accent)", color: "#F3E4E7", border: "none", boxShadow: "0 2px 8px rgba(162,58,76,0.3)" }), fontSize: "12px", padding: "6px 14px" }}>
                {detalhe}
              </button>
            ))}
            {selected.filter(d => !opcoes.includes(d)).map((detalhe) => (
              <button key={detalhe} onClick={() => toggleDetalhe(detalhe)} disabled={locked} className="rounded-full px-3 py-1.5 text-xs font-medium flex items-center gap-1" style={{ background: "var(--accent)", color: "#F3E4E7", border: "none", fontSize: "12px", padding: "6px 14px" }}>
                {detalhe} <X size={10} />
              </button>
            ))}
          </div>
          {selected.length > 0 && (
            <p className="text-[10px] mt-2" style={{ color: "var(--ink-faint)" }}>{selected.length} detalhe(s) selecionado(s)</p>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================
// COMPONENTE: CampoQuantidade
// ============================================

function CampoQuantidade({ value, onChange, locked, label }) {
  const [modo, setModo] = useState(() => {
    if (value === "" || value === "0" || value === "Nenhuma") return "nenhuma";
    return "numero";
  });
  const valorNumerico = value === "" || value === "0" || value === "Nenhuma" ? 0 : parseInt(value) || 0;

  function handleModoChange(novoModo) {
    setModo(novoModo);
    if (novoModo === "nenhuma") {
      onChange("");
    } else {
      onChange("1");
    }
  }

  function handleChange(val) {
    const num = Math.max(0, parseInt(val) || 0);
    onChange(String(num));
  }

  return (
    <div className="mb-4 p-3 rounded-xl" style={{ background: "var(--card-alt)", border: "1px solid var(--line)", borderRadius: "12px" }}>
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-bold" style={{ color: "#D4A13A", fontSize: "15px", letterSpacing: "0.02em", textTransform: "uppercase", display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ display: "inline-block", width: "4px", height: "20px", background: "#D4A13A", borderRadius: "2px" }}></span>
          {label || "Quantidade"}
        </p>
        {!locked && (
          <div className="flex gap-2">
            <button onClick={() => handleModoChange("nenhuma")} className={`rounded-full px-3 py-1 text-xs font-medium transition-all ${modo === "nenhuma" ? "btn-primary" : "btn-ghost"}`} style={{ ...(modo === "nenhuma" && { background: "var(--accent)", color: "#F3E4E7", border: "none" }) }}>Nenhuma</button>
            <button onClick={() => handleModoChange("numero")} className={`rounded-full px-3 py-1 text-xs font-medium transition-all ${modo === "numero" ? "btn-primary" : "btn-ghost"}`} style={{ ...(modo === "numero" && { background: "var(--accent)", color: "#F3E4E7", border: "none" }) }}>Especificar</button>
          </div>
        )}
      </div>
      {modo === "nenhuma" ? (
        <p className="text-sm" style={{ color: "var(--ink-soft)" }}>Nenhuma quantidade informada</p>
      ) : (
        <div className="flex items-center gap-3">
          <button onClick={() => !locked && handleChange(Math.max(0, valorNumerico - 1))} disabled={locked || valorNumerico === 0} className="btn-ghost rounded-full w-10 h-10 flex items-center justify-center text-lg font-bold" style={{ borderColor: "#D4A13A", color: "#D4A13A" }}>-</button>
          <input type="number" min="0" disabled={locked} className="input w-24 text-center px-2 py-2 text-lg font-bold" style={{ fontSize: "18px", fontWeight: "700" }} value={valorNumerico} onChange={(e) => handleChange(e.target.value)} />
          <button onClick={() => !locked && handleChange(valorNumerico + 1)} disabled={locked} className="btn-ghost rounded-full w-10 h-10 flex items-center justify-center text-lg font-bold" style={{ borderColor: "#D4A13A", color: "#D4A13A" }}>+</button>
          <span className="text-sm" style={{ color: "var(--ink-soft)" }}>unidade(s)</span>
        </div>
      )}
    </div>
  );
}
// ============================================
// APP PRINCIPAL
// ============================================
export default function App() {
  const queryClient = useQueryClient();
  const { create: createInspectionDB, fetchAll: fetchInspectionsDB, update: updateInspectionDB, remove: deleteInspectionDB } = useSupabase();

  const [showBackupModal, setShowBackupModal] = useState(false);
  const { exportBackupRapido, exportBackupCompleto, importBackup, loading: backupLoading } = useBackup();

  const [view, setView] = useState("list");
  const [currentId, setCurrentId] = useState(null);
  const [query, setQuery] = useState("");
  const [dateFilter, setDateFilter] = useState(null);
  const [calendarVisible, setCalendarVisible] = useState(true);
  const [theme, setTheme] = useState("dark");
  const [pendingModel, setPendingModel] = useState(null);
  const [customModels, setCustomModels] = useState([]);
  const [saveState, setSaveState] = useState("idle");
  // DIAS AGENDADOS
const [diasAgendados, setDiasAgendados] = useState([]);

const agendarDia = (data) => {
  console.log('📅 Tentando agendar:', data); // ← ADICIONE ESTA LINHA
  if (diasAgendados.includes(data)) {
    alert('📌 Esta data já está agendada!');
    return;
  }
  setDiasAgendados([...diasAgendados, data]);
  alert(`✅ Dia ${fmtDate(data)} agendado com sucesso!`);
};

const removerAgendamento = (data) => {
  setDiasAgendados(diasAgendados.filter(d => d !== data));
};

  const { data: inspections = [], isLoading: loading, error: loadError, refetch: refetchInspections } = useQuery({
    queryKey: ['inspections'],
    queryFn: async () => {
      const data = await fetchInspectionsDB();
      return (data || []).map(item => ({
        ...item,
        id: item.id,
        capaFoto: item.capa_foto ? { src: item.capa_foto } : null,
        ambientes: item.ambientes || [],
        medidores: item.medidores || {},
        chaves: item.chaves || {},
        signatures: item.signatures || {},
        parecerTecnico: item.parecer_tecnico || "",
        anexosParecer: item.anexos_parecer || [],
        imovel: item.imovel || {},
      }));
    },
    staleTime: 1000 * 60 * 5,
  });

  const current = inspections?.find((i) => i.id === currentId) || null;

  const uploadToSupabase = async (file, path) => {
    try {
      const { data, error } = await supabase.storage.from('inspections').upload(`${path}/${Date.now()}_${file.name}`, file);
      if (error) throw error;
      const { data: urlData } = supabase.storage.from('inspections').getPublicUrl(data.path);
      return urlData.publicUrl;
    } catch (error) {
      console.error('Erro no upload:', error);
      throw error;
    }
  };

  const createMutation = useMutation({
    mutationFn: async (data) => {
      let capaFotoUrl = null;
      if (data.capaFoto) {
        try {
          const response = await fetch(data.capaFoto.src);
          const blob = await response.blob();
          const file = new File([blob], "capa.jpg", { type: "image/jpeg" });
          const compressed = await compressImage(file, 800, 800, 0.7);
          capaFotoUrl = await uploadToSupabase(compressed, `inspections/capa`);
        } catch (error) { console.error("Erro ao fazer upload da capa:", error); }
      }
      const inspectionData = {
        tipo: data.tipo || "Entrada",
        data_vistoria: data.dataVistoria || todayISO(),
        vistoriador: data.vistoriador || "",
        mobiliario: data.mobiliario || "Vazio",
        status: data.status || "Em andamento",
        imovel: data.imovel || {},
        capa_foto: capaFotoUrl || null,
        ambientes: data.ambientes || [],
        medidores: data.medidores || { agua: {}, energia: {}, gas: {} },
        chaves: data.chaves || { entrada: {}, garagem: {}, controle: {}, tags: {}, outras: [] },
        signatures: data.signatures || { vistoriador: null, locador: null, locatario: null },
        parecer_tecnico: data.parecerTecnico || "",
        anexos_parecer: data.anexosParecer || [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      const result = await createInspectionDB(inspectionData);
      return { ...data, id: result.id, capaFoto: capaFotoUrl ? { src: capaFotoUrl } : null };
    },
    onSuccess: (newInsp) => {
      queryClient.setQueryData(['inspections'], (old) => [newInsp, ...(old || [])]);
      setCurrentId(newInsp.id);
      setView("detail");
      setSaveState("saved");
    },
    onError: (error) => {
      console.error('Erro ao criar:', error);
      setSaveState("error");
      alert("Erro ao criar vistoria. Tente novamente.");
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const supabaseData = {
        tipo: data.tipo || "Entrada",
        data_vistoria: data.dataVistoria || todayISO(),
        vistoriador: data.vistoriador || "",
        mobiliario: data.mobiliario || "Vazio",
        status: data.status || "Em andamento",
        imovel: data.imovel || {},
        capa_foto: data.capaFoto?.src || null,
        ambientes: data.ambientes || [],
        medidores: data.medidores || {},
        chaves: data.chaves || {},
        signatures: data.signatures || {},
        parecer_tecnico: data.parecerTecnico || "",
        anexos_parecer: data.anexosParecer || [],
        updated_at: new Date().toISOString(),
      };
      await updateInspectionDB(id, supabaseData);
      return { id, data };
    },
    onSuccess: ({ id, data }) => {
      queryClient.setQueryData(['inspections'], (old) => old.map((i) => (i.id === id ? { ...i, ...data } : i)));
      setSaveState("saved");
    },
    onError: (error) => {
      console.error('Erro ao atualizar:', error);
      setSaveState("error");
      alert("Erro ao atualizar vistoria. Tente novamente.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      await deleteInspectionDB(id);
      return id;
    },
    onSuccess: (id) => {
      queryClient.setQueryData(['inspections'], (old) => old.filter((i) => i.id !== id));
      if (currentId === id) { setCurrentId(null); setView("list"); }
      setSaveState("saved");
    },
    onError: (error) => {
      console.error('Erro ao deletar:', error);
      setSaveState("error");
      alert("Erro ao deletar vistoria. Tente novamente.");
    },
  });

  const createInspection = (data) => createMutation.mutate(data);
  const updateInspection = (id, updater) => {
    const currentInsp = inspections.find(i => i.id === id);
    if (currentInsp) {
      const updated = updater(currentInsp);
      updateMutation.mutate({ id, data: updated });
    }
  };
  const deleteInspection = (id) => deleteMutation.mutate(id);

  const isCreating = createMutation.isPending;
  const isUpdating = updateMutation.isPending;
  const isDeleting = deleteMutation.isPending;
  const isMutating = isCreating || isUpdating || isDeleting;

  const handleExportRapido = async () => {
    try {
      const result = await exportBackupRapido(inspections);
      setSaveState('saved');
      return result;
    } catch (error) {
      console.error('Erro ao exportar rápido:', error);
      setSaveState('error');
      throw error;
    }
  };

  const handleExportCompleto = async () => {
    try {
      const result = await exportBackupCompleto(inspections);
      setSaveState('saved');
      return result;
    } catch (error) {
      console.error('Erro ao exportar completo:', error);
      setSaveState('error');
      throw error;
    }
  };

  const handleImportBackup = async (file) => {
    try {
      const result = await importBackup(file, async (data) => {
        let importedCount = 0;
        let errorCount = 0;
        for (const item of data) {
          try {
            const exists = inspections.find(i => i.id === item.id);
            const inspectionData = {
              tipo: item.tipo || "Entrada",
              data_vistoria: item.dataVistoria || todayISO(),
              vistoriador: item.vistoriador || "",
              mobiliario: item.mobiliario || "Vazio",
              status: item.status || "Em andamento",
              imovel: item.imovel || {},
              capa_foto: item.capaFoto?.src || null,
              ambientes: item.ambientes || [],
              medidores: item.medidores || {},
              chaves: item.chaves || {},
              signatures: item.signatures || {},
              parecer_tecnico: item.parecerTecnico || "",
              anexos_parecer: item.anexosParecer || [],
              updated_at: new Date().toISOString(),
            };
            if (exists) {
              await updateInspectionDB(item.id, { ...inspectionData, updated_at: new Date().toISOString() });
            } else {
              await createInspectionDB({ ...inspectionData, created_at: new Date().toISOString(), updated_at: new Date().toISOString() });
            }
            importedCount++;
          } catch (err) { console.error('Erro ao importar item:', item.id, err); errorCount++; }
        }
        await refetchInspections();
        if (errorCount > 0) {
          alert(`⚠️ ${importedCount} importados, ${errorCount} com erro`);
        } else {
          alert(`✅ ${importedCount} vistorias importadas com sucesso!`);
        }
      });
      setSaveState('saved');
      return result;
    } catch (error) {
      console.error('Erro ao importar backup:', error);
      setSaveState('error');
      throw error;
    }
  };

  useEffect(() => {
    window.currentInspectionId = currentId;
  }, [currentId]);

  function toggleTheme() {
    setTheme((t) => t === "dark" ? "light" : "dark");
  }

  async function saveCustomModel(model) {
    setCustomModels((prev) => [...prev, model]);
  }

  async function deleteCustomModel(id) {
    setCustomModels((prev) => prev.filter((m) => m.id !== id));
  }

  function toggleCalendar() {
    setCalendarVisible((v) => !v);
  }

  function startNew(modelKey = null) {
    setPendingModel(modelKey);
    setView("new");
  }

  async function generateExample() {
    createInspection(buildExampleInspection());
  }

  const filtered = inspections.filter((i) => {
    const q = query.toLowerCase();
    const matchesText = (
      (i.imovel?.endereco || "").toLowerCase().includes(q) ||
      (i.imovel?.bairro || "").toLowerCase().includes(q) ||
      (i.imovel?.cidade || "").toLowerCase().includes(q) ||
      (i.imovel?.proprietario || "").toLowerCase().includes(q) ||
      (i.vistoriador || "").toLowerCase().includes(q)
    );
    const matchesDate = !dateFilter || i.dataVistoria === dateFilter;
    return matchesText && matchesDate;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 size={22} className="animate-spin" style={{ color: "var(--ink-soft)" }} />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex items-center justify-center py-24 flex-col gap-4">
        <AlertTriangle size={32} style={{ color: "var(--bad)" }} />
        <p style={{ color: "var(--ink-soft)" }}>Erro ao carregar vistorias: {loadError.message}</p>
        <button onClick={() => refetchInspections()} className="btn-primary rounded-full px-4 py-2 text-sm">Tentar novamente</button>
      </div>
    );
  }

  return (
    <div className={`app-root ${theme === "light" ? "theme-light" : ""}`}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
        .app-root {
          --bg: #14161F;
          --card: #1C1F2B;
          --card-alt: #232637;
          --line: #343953;
          --ink: #C98A96;
          --ink-strong: #E3AEB8;
          --ink-soft: #8C6670;
          --ink-faint: #6B5058;
          --accent: #A23A4C;
          --accent-hover: #8A2F3F;
          --good: #3FA76B;
          --good-bg: rgba(63,167,107,0.16);
          --warn: #D4A13A;
          --warn-bg: rgba(212,161,58,0.16);
          --bad: #D3564A;
          --bad-bg: rgba(211,86,74,0.16);
          --worse: #8E2E3D;
          --worse-bg: rgba(142,46,61,0.28);
          --neutral: #6B7280;
          --neutral-bg: rgba(107,114,128,0.18);
          font-family: 'Inter', sans-serif;
          background: var(--bg);
          color: var(--ink);
          min-height: 100vh;
        }
        .app-root h1, .app-root h2, .app-root h3, .app-root .display { font-family: 'Space Grotesk', sans-serif; color: var(--ink-strong); }
        .app-root.theme-light {
          --bg: #F4EFEA;
          --card: #FFFFFF;
          --card-alt: #F7F0EC;
          --line: #E3D6CE;
          --ink: #7A3040;
          --ink-strong: #4E1B26;
          --ink-soft: #93636D;
          --ink-faint: #B08D93;
          --accent: #A23A4C;
          --accent-hover: #8A2F3F;
        }
        .app-root.theme-light .input, .app-root.theme-light .select, .app-root.theme-light .textarea { background: #FFFFFF; }
        .app-root.theme-light .estado-btn { background: #FFFFFF; }
        .app-root .mono { font-family: 'JetBrains Mono', monospace; }
        .topbar { background: var(--card); color: var(--ink-strong); border-bottom: 1px solid var(--line); }
        .card { background: var(--card); border: 1px solid var(--line); border-radius: 16px; }
        .btn-primary { background: var(--accent); color: #F3E4E7; border: none; font-weight: 600; }
        .btn-primary:hover { background: var(--accent-hover); }
        .btn-primary:disabled { opacity: 0.45; cursor: not-allowed; }
        .btn-secondary { background: transparent; color: var(--ink-strong); border: 1.5px solid var(--accent); font-weight: 600; }
        .btn-secondary:hover { background: var(--accent); color: #F3E4E7; }
        .btn-ghost { background: transparent; border: 1px solid var(--line); color: var(--ink-soft); }
        .btn-ghost:hover { border-color: var(--accent); color: var(--ink-strong); }
        .input, .textarea, .select { background: #1A1D28; border: 1.5px solid var(--line); border-radius: 999px; color: var(--ink-strong); }
        .textarea { border-radius: 22px; }
        .input::placeholder, .textarea::placeholder { color: var(--ink-faint); }
        .input:focus, .textarea:focus, .select:focus { outline: none; border-color: var(--accent); }
        .label { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: var(--ink-soft); }
        .badge { font-size: 11px; font-weight: 700; padding: 2px 9px; border-radius: 999px; text-transform: uppercase; letter-spacing: 0.04em; }
        .badge-good { background: var(--good-bg); color: var(--good); }
        .badge-warn { background: var(--warn-bg); color: var(--warn); }
        .badge-bad { background: var(--bad-bg); color: var(--bad); }
        .badge-worse { background: var(--worse-bg); color: #E38E9A; }
        .badge-neutral { background: var(--neutral-bg); color: #A6ACB8; }
        .estado-btn { border: 1.5px solid var(--line); background: #1A1D28; font-weight: 600; font-size: 13px; color: var(--ink-soft); border-radius: 999px; }
        .estado-btn.active-Novo { background: var(--neutral); border-color: var(--neutral); color: #fff; }
        .estado-btn.active-Bom { background: var(--good); border-color: var(--good); color: #fff; }
        .estado-btn.active-Regular { background: var(--warn); border-color: var(--warn); color: #1B1500; }
        .estado-btn.active-Ruim { background: var(--bad); border-color: var(--bad); color: #fff; }
        .estado-btn.active-Péssimo { background: var(--worse); border-color: var(--worse); color: #fff; }
        .estado-btn.active-semteste { background: var(--ink-faint); border-color: var(--ink-faint); color: #fff; }
        .tab-btn { border: 1.5px solid var(--line); background: transparent; color: var(--ink-soft); font-weight: 600; border-radius: 999px; }
        .tab-btn.active { background: var(--accent); border-color: var(--accent); color: #F3E4E7; }
        .stamp { border: 2.5px solid var(--good); color: var(--good); border-radius: 999px; font-family: 'Space Grotesk', sans-serif; font-weight: 700; transform: rotate(-8deg); letter-spacing: 0.06em; }
        .photo-thumb { border: 1px solid var(--line); border-radius: 10px; overflow: hidden; position: relative; }
        .photo-date { position: absolute; left: 0; right: 0; bottom: 0; font-size: 8.5px; text-align: center; padding: 1px 2px; background: rgba(0,0,0,0.65); color: #fff; font-family: 'JetBrains Mono', monospace; }
        .divider { border-top: 1px dashed var(--line); }
        @keyframes fadeSlideUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes popIn { from { opacity: 0; transform: scale(0.92); } to { opacity: 1; transform: scale(1); } }
        .view-enter { animation: fadeSlideUp 0.32s ease both; }
        .btn-primary, .btn-secondary, .btn-ghost, .tab-btn, .estado-btn { transition: all 0.15s ease; }
        .btn-primary:active, .btn-secondary:active { transform: scale(0.96); }
        .tab-btn.active { animation: popIn 0.2s ease; }
        @media print {
          @page { margin: 14mm 12mm; }
          .no-print { display: none !important; }
          .app-root { background: #fff !important; color: #1E2723 !important; }
          .app-root h1, .app-root h2, .app-root h3, .app-root .display { color: #1E2723 !important; }
          .print-area { max-width: 100% !important; padding: 0 !important; margin: 0 !important; color: #1E2723 !important; }
          .print-area .card { border: 1px solid #ccc !important; border-radius: 4px !important; box-shadow: none !important; background: #fff !important; }
          .print-ambiente, .print-block { break-inside: avoid; page-break-inside: avoid; }
          .stamp, .badge { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
        }
      `}</style>

      <LightboxContext.Provider value={null}>
        {view === "list" && (
          <div key="list" className="view-enter">
            <ListView
              inspections={filtered}
              allInspections={inspections}
              query={query}
              setQuery={setQuery}
              dateFilter={dateFilter}
              setDateFilter={setDateFilter}
              calendarVisible={calendarVisible}
              toggleCalendar={toggleCalendar}
              onOpen={(id) => { setCurrentId(id); setView("detail"); }}
              onNew={() => startNew(null)}
              onUseModel={(key) => startNew(key)}
              onGenerateExample={generateExample}
              onDelete={deleteInspection}
              saveState={saveState}
              customModels={customModels}
              onCreateCustomModel={() => setView("buildModel")}
              onDeleteCustomModel={deleteCustomModel}
              theme={theme}
              toggleTheme={toggleTheme}
              isMutating={isMutating}
              onBackup={() => setShowBackupModal(true)}
              backupLoading={backupLoading}
              diasAgendados={diasAgendados}
              onAgendarDia={agendarDia}
              onRemoverAgendamento={removerAgendamento}
            />
          </div>
        )}

        {view === "new" && (
          <div key="new" className="view-enter">
            <NewInspectionView
              onCancel={() => setView("list")}
              onCreate={createInspection}
              initialModel={pendingModel}
            />
          </div>
        )}

        {view === "buildModel" && (
          <div key="buildModel" className="view-enter">
            <ModelBuilderView
              onCancel={() => setView("list")}
              onSave={async (model) => { await saveCustomModel(model); setView("list"); }}
            />
          </div>
        )}

        {view === "detail" && current && (
          <div key="detail" className="view-enter">
            <DetailView
              inspection={current}
              onBack={() => { setView("list"); setCurrentId(null); }}
              onUpdate={(updater) => updateInspection(current.id, updater)}
              customModels={customModels}
              allInspections={inspections}
              uploadToSupabase={uploadToSupabase}
            />
          </div>
        )}

        <BackupModal
          isOpen={showBackupModal}
          onClose={() => setShowBackupModal(false)}
          onExportRapido={handleExportRapido}
          onExportCompleto={handleExportCompleto}
          onImport={handleImportBackup}
          loading={backupLoading}
        />
      </LightboxContext.Provider>
    </div>
  );
}

// ============================================
// COMPONENTE: ListView
// ============================================

function ListView({
  inspections, allInspections, query, setQuery, dateFilter, setDateFilter,
  calendarVisible, toggleCalendar, onOpen, onNew, onUseModel, onGenerateExample,
  onDelete, saveState, customModels, onCreateCustomModel, onDeleteCustomModel,
  theme, toggleTheme, isMutating, onBackup, backupLoading
}) {
  const [tab, setTab] = useState("vistorias");

  return (
    <div className="min-h-full">
      <div className="topbar px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ClipboardList size={26} strokeWidth={2} style={{ color: "var(--accent)" }} />
          <div>
            <h1 className="display text-xl font-bold leading-none">Vistor<span style={{ color: "var(--accent)" }}>IA</span></h1>
            <p className="text-xs mt-1 font-semibold" style={{ color: "var(--ink-soft)" }}>PEREIRA Gestão Imobiliária</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {isMutating && <Loader2 size={16} className="animate-spin" style={{ color: "var(--accent)" }} />}
          <SaveIndicator state={saveState} />
          <BackupButton onClick={onBackup} loading={backupLoading} />
          <button onClick={toggleTheme} className="btn-ghost rounded-full p-2.5" title="Alternar tema claro/escuro">
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button onClick={onNew} className="btn-primary rounded-full px-4 py-2.5 flex items-center gap-2 text-sm">
            <Plus size={17} /> Nova vistoria
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 pt-6">
        <div className="flex items-center gap-2 mb-6 flex-wrap">
          <button onClick={() => setTab("vistorias")} className={`tab-btn px-4 py-2 text-sm flex items-center gap-1.5 ${tab === "vistorias" ? "active" : ""}`}>
            <ClipboardList size={14} /> Minhas vistorias
          </button>
          <button onClick={() => setTab("modelos")} className={`tab-btn px-4 py-2 text-sm flex items-center gap-1.5 ${tab === "modelos" ? "active" : ""}`}>
            <Layers size={14} /> Vistorias pré-prontas
          </button>
          <button onClick={() => setTab("ajuda")} className={`tab-btn px-4 py-2 text-sm flex items-center gap-1.5 ${tab === "ajuda" ? "active" : ""}`}>
            <HelpCircle size={14} /> Como usar
          </button>
        </div>
      </div>

      {tab === "ajuda" && <AjudaTab />}
      {tab === "modelos" && <ModelosTab onUseModel={onUseModel} onGenerateExample={onGenerateExample} customModels={customModels} onCreateCustomModel={onCreateCustomModel} onDeleteCustomModel={onDeleteCustomModel} />}
      {tab === "vistorias" && (
        <div className="max-w-5xl mx-auto px-6 pb-8">
          {calendarVisible ? (
            <CalendarWidget
  inspections={allInspections}
  dateFilter={dateFilter}
  setDateFilter={setDateFilter}
  onHide={toggleCalendar}
  onAgendarVistoria={(data) => {
    onNew();
    console.log('📅 Agendando vistoria para:', data);
  }}
  onDeleteVistoria={(id) => {
    onDelete(id);
  }}
/>

          ) : (
            <button onClick={toggleCalendar} className="btn-ghost rounded-full px-4 py-2 text-xs flex items-center gap-2 mb-6">
              <Eye size={13} /> Mostrar calendário
            </button>
          )}

          {dateFilter && (
            <div className="flex items-center gap-2 mb-4 text-xs" style={{ color: "var(--ink-soft)" }}>
              <span>Filtrando por {fmtDate(dateFilter)}</span>
              <button onClick={() => setDateFilter(null)} className="underline" style={{ color: "var(--accent)" }}>limpar</button>
            </div>
          )}

          <div className="relative mb-6">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: "var(--ink-soft)" }} />
            <input className="input w-full pl-10 pr-3 py-2.5 text-sm" placeholder="Buscar por endereço, proprietário ou vistoriador..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>

          {inspections.length === 0 ? (
            <div className="card p-12 text-center">
              <Building2 size={36} className="mx-auto mb-3" style={{ color: "var(--ink-soft)" }} />
              <h3 className="display text-lg font-semibold mb-1">Nenhuma vistoria ainda</h3>
              <p className="text-sm mb-5" style={{ color: "var(--ink-soft)" }}>Crie sua primeira vistoria para começar a registrar ambientes, itens e avarias.</p>
              <button onClick={onNew} className="btn-primary rounded-full px-5 py-2.5 text-sm inline-flex items-center gap-2">
                <Plus size={16} /> Nova vistoria
              </button>
            </div>
          ) : (
            <div className="grid gap-3">
              {inspections.map((insp) => {
                const totalItens = insp.ambientes?.reduce((a, amb) => a + (amb?.itens?.length || 0), 0) || 0;
                const avarias = insp.ambientes?.reduce((a, amb) => a + (amb?.itens?.filter((it) => it.temDano)?.length || 0), 0) || 0;
                const statusCor = insp.status === "Finalizada" ? "var(--good)" : "var(--warn)";
                return (
                  <div key={insp.id} className="card p-4 flex items-center gap-4">
                    <div className="flex items-center justify-center rounded-xl shrink-0 overflow-hidden" style={{ width: 46, height: 46, background: "var(--card-alt)" }}>
                      {insp.capaFoto ? <img src={insp.capaFoto.src} alt="" className="w-full h-full object-cover" /> : <Building2 size={20} style={{ color: "var(--accent)" }} />}
                    </div>
                    <div className="flex-1 min-w-0 cursor-pointer" onClick={() => onOpen(insp.id)}>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-sm truncate" style={{ color: "var(--ink-strong)" }}>
                          {enderecoCompleto(insp.imovel) || "Endereço não informado"}
                        </h3>
                        <span className="badge" style={{ background: `${statusCor}20`, color: statusCor }}>{insp.status || "Em andamento"}</span>
                        <span className="badge badge-neutral">{insp.tipo}</span>
                      </div>
                      <p className="text-xs mt-1 mono" style={{ color: "var(--ink-soft)" }}>
                        {fmtDate(insp.dataVistoria)} · {insp.vistoriador || "sem vistoriador"} · {insp.ambientes?.length || 0} ambientes · {totalItens} itens
                        {avarias > 0 && <span style={{ color: "var(--bad)" }}> · {avarias} avarias</span>}
                      </p>
                    </div>
                    <button onClick={() => onDelete(insp.id)} className="btn-ghost rounded-full p-2" title="Excluir"><Trash2 size={15} /></button>
                    <button onClick={() => onOpen(insp.id)} className="btn-secondary rounded-full px-3 py-2 text-xs">Abrir</button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
// ============================================
// COMPONENTE: AjudaTab
// ============================================

function AjudaTab() {
  const passos = [
    { titulo: "Crie uma nova vistoria", texto: "Toque em \"Nova vistoria\" e preencha os dados gerais (tipo, data, vistoriador) e os dados do imóvel." },
    { titulo: "Escolha um modelo (opcional)", texto: "Na aba \"Vistorias pré-prontas\", use um modelo pronto (Kitnet, Casa, Apartamento, Comercial) ou o seu próprio modelo salvo." },
    { titulo: "Adicione e edite ambientes", texto: "Use \"Adicionar ambiente\" para incluir cômodos prontos ou personalizados." },
    { titulo: "Preencha cada item", texto: "Marque o estado, preencha os campos técnicos e registre avarias quando houver." },
    { titulo: "Preencha medidores e chaves", texto: "Registre a leitura de água, energia e gás e a quantidade de chaves." },
    { titulo: "Finalize e assine", texto: "Revise o laudo, assine digitalmente e finalize a vistoria." },
    { titulo: "Gere o PDF", texto: "No laudo, toque em \"Imprimir / salvar PDF\"." },
  ];

  return (
    <div className="max-w-3xl mx-auto px-6 pb-8">
      <div className="card p-6 mb-4">
        <h2 className="display text-lg font-bold mb-1">Como usar o VistorIA</h2>
        <p className="text-sm" style={{ color: "var(--ink-soft)" }}>Um passo a passo rápido para fazer sua primeira vistoria.</p>
      </div>
      <div className="grid gap-3">
        {passos.map((p, i) => (
          <div key={i} className="card p-4 flex gap-3">
            <div className="shrink-0 rounded-full flex items-center justify-center font-bold text-sm" style={{ width: 30, height: 30, background: "var(--accent)", color: "#F3E4E7" }}>{i + 1}</div>
            <div>
              <h3 className="font-semibold text-sm mb-0.5" style={{ color: "var(--ink-strong)" }}>{p.titulo}</h3>
              <p className="text-sm" style={{ color: "var(--ink-soft)" }}>{p.texto}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================
// COMPONENTE: ModelosTab
// ============================================

function ModelosTab({ onUseModel, onGenerateExample, customModels, onCreateCustomModel, onDeleteCustomModel }) {
  return (
    <div className="max-w-5xl mx-auto px-6 pb-8">
      <div className="card p-5 mb-6 flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h3 className="display text-sm font-bold mb-1">Vistoria de exemplo</h3>
          <p className="text-xs" style={{ color: "var(--ink-soft)" }}>Gera uma vistoria completa já preenchida para você ver como fica o resultado final.</p>
        </div>
        <button onClick={onGenerateExample} className="btn-primary rounded-full px-4 py-2.5 text-sm flex items-center gap-2 shrink-0">
          <Plus size={16} /> Gerar exemplo
        </button>
      </div>

      <div className="flex items-center justify-between mb-3">
        <h3 className="display text-sm font-bold">Modelos por tipo de imóvel</h3>
        <button onClick={onCreateCustomModel} className="btn-secondary rounded-full px-3 py-2 text-xs flex items-center gap-1.5">
          <Wand2 size={13} /> Criar meu modelo
        </button>
      </div>
      <div className="grid gap-3 mb-6" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))" }}>
        {Object.entries(PROPERTY_MODELS).map(([key, model]) => (
          <div key={key} className="card p-4 flex flex-col">
            <h4 className="display text-sm font-bold mb-1">{model.label}</h4>
            <p className="text-xs mb-3 flex-1" style={{ color: "var(--ink-soft)" }}>{model.descricao}</p>
            <p className="text-xs mb-3 mono" style={{ color: "var(--ink-faint)" }}>{Object.keys(model.ambientes).join(" · ")}</p>
            <button onClick={() => onUseModel(key)} className="btn-secondary rounded-full px-3 py-2 text-xs w-fit">Usar este modelo</button>
          </div>
        ))}
      </div>

      {customModels.length > 0 && (
        <>
          <h3 className="display text-sm font-bold mb-3">Meus modelos</h3>
          <div className="grid gap-3 mb-4" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))" }}>
            {customModels.map((model) => (
              <div key={model.id} className="card p-4 flex flex-col">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h4 className="display text-sm font-bold">{model.label}</h4>
                  <button onClick={() => onDeleteCustomModel(model.id)} className="btn-ghost rounded-full p-1.5 shrink-0" title="Excluir modelo"><Trash2 size={12} /></button>
                </div>
                <p className="text-xs mb-3 flex-1" style={{ color: "var(--ink-soft)" }}>{model.descricao}</p>
                <p className="text-xs mb-3 mono" style={{ color: "var(--ink-faint)" }}>{Object.keys(model.ambientes).join(" · ") || "sem ambientes"}</p>
                <button onClick={() => onUseModel(model)} className="btn-secondary rounded-full px-3 py-2 text-xs w-fit">Usar este modelo</button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ============================================
// COMPONENTE: ModelBuilderView
// ============================================

function ModelBuilderView({ onCancel, onSave }) {
  const [nome, setNome] = useState("");
  const [ambientes, setAmbientes] = useState([{ id: uid(), nome: "", itensTexto: "" }]);
  const [saving, setSaving] = useState(false);

  function updateAmbiente(id, field, value) {
    setAmbientes((prev) => prev.map((a) => (a.id === id ? { ...a, [field]: value } : a)));
  }

  function addAmbienteRow() {
    setAmbientes((prev) => [...prev, { id: uid(), nome: "", itensTexto: "" }]);
  }

  function removeAmbienteRow(id) {
    setAmbientes((prev) => prev.filter((a) => a.id !== id));
  }

  const validAmbientes = ambientes.filter((a) => a.nome.trim());
  const canSave = nome.trim() && validAmbientes.length > 0;

  async function handleSave() {
    if (!canSave) return;
    setSaving(true);
    const ambientesObj = {};
    validAmbientes.forEach((a) => {
      const itens = a.itensTexto.split(",").map((s) => s.trim()).filter(Boolean);
      ambientesObj[a.nome.trim()] = itens.length > 0 ? itens : ["Estado geral"];
    });
    await onSave({ id: uid(), label: nome.trim(), descricao: "Modelo personalizado", ambientes: ambientesObj });
    setSaving(false);
  }

  return (
    <div className="min-h-full">
      <div className="topbar px-6 py-5 flex items-center gap-3">
        <button onClick={onCancel} className="btn-ghost rounded-full p-2"><ArrowLeft size={18} /></button>
        <h1 className="display text-lg font-bold">Criar meu modelo de vistoria</h1>
      </div>
      <div className="max-w-2xl mx-auto px-6 py-8">
        <div className="card p-6 mb-4">
          <label className="label block mb-1.5">Nome do modelo</label>
          <input className="input w-full px-4 py-2.5 text-sm" placeholder="Ex: Sobrado duplex, Loja de rua..." value={nome} onChange={(e) => setNome(e.target.value)} />
        </div>
        <div className="card p-6 mb-4">
          <h2 className="display text-sm font-bold mb-4 flex items-center gap-2"><Layers size={15} /> Ambientes do modelo</h2>
          <div className="grid gap-3">
            {ambientes.map((a) => (
              <div key={a.id} className="p-3 rounded-2xl" style={{ border: "1px solid var(--line)", background: "var(--card-alt)" }}>
                <div className="flex items-center gap-2 mb-2">
                  <input className="input flex-1 px-4 py-2 text-sm" placeholder="Nome do ambiente" value={a.nome} onChange={(e) => updateAmbiente(a.id, "nome", e.target.value)} />
                  {ambientes.length > 1 && <button onClick={() => removeAmbienteRow(a.id)} className="btn-ghost rounded-full p-2 shrink-0"><Trash2 size={13} /></button>}
                </div>
                <input className="input w-full px-4 py-2 text-sm" placeholder="Itens separados por vírgula (ex: Teto, Parede, Piso)" value={a.itensTexto} onChange={(e) => updateAmbiente(a.id, "itensTexto", e.target.value)} />
              </div>
            ))}
          </div>
          <button onClick={addAmbienteRow} className="btn-ghost rounded-full px-3 py-2 text-xs mt-3 flex items-center gap-1.5"><Plus size={13} /> Adicionar ambiente</button>
        </div>
        <div className="flex justify-end gap-3">
          <button onClick={onCancel} className="btn-ghost rounded-full px-5 py-2.5 text-sm">Cancelar</button>
          <button disabled={!canSave || saving} onClick={handleSave} className="btn-primary rounded-full px-5 py-2.5 text-sm">{saving ? "Salvando..." : "Salvar modelo"}</button>
        </div>
      </div>
    </div>
  );
}

// ============================================
// COMPONENTE: NewInspectionView
// ============================================

function NewInspectionView({ onCancel, onCreate, initialModel }) {
  const [form, setForm] = useState({
    tipo: "Entrada",
    dataVistoria: todayISO(),
    vistoriador: "",
    mobiliario: "Vazio",
    cep: "",
    endereco: "",
    numero: "",
    bairro: "",
    cidade: "",
    estado: "",
    complemento: "",
    metragem: "",
    proprietario: "",
    inquilino: "",
    tipoImovel: (typeof initialModel === "string" && initialModel) || "Apartamento",
  });
  const [cepStatus, setCepStatus] = useState("idle");
  const [modelKey, setModelKey] = useState(initialModel || null);
  const [capaFoto, setCapaFoto] = useState(null);
  const capaFileRef = useRef(null);

  function set(field, value) { setForm((f) => ({ ...f, [field]: value })); }

  async function handleCepBlur() {
    const digits = form.cep.replace(/\D/g, "");
    if (digits.length !== 8) return;
    setCepStatus("loading");
    try {
      const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
      const data = await res.json();
      if (data.erro) { setCepStatus("error"); return; }
      setForm((f) => ({ ...f, endereco: data.logradouro || f.endereco, bairro: data.bairro || f.bairro, cidade: data.localidade || f.cidade, estado: data.uf || f.estado, complemento: data.complemento || f.complemento }));
      setCepStatus("ok");
    } catch { setCepStatus("error"); }
  }

  async function handleCapaUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const src = await fileToDataURL(file);
    setCapaFoto({ src, date: new Date().toISOString() });
    e.target.value = "";
  }

  function submit() {
    onCreate({
      tipo: form.tipo,
      dataVistoria: form.dataVistoria,
      vistoriador: form.vistoriador,
      mobiliario: form.mobiliario,
      capaFoto,
      ambientes: modelKey ? ambientesFromModel(modelKey) : [],
      imovel: {
        cep: form.cep,
        endereco: form.endereco,
        numero: form.numero,
        bairro: form.bairro,
        cidade: form.cidade,
        estado: form.estado,
        complemento: form.complemento,
        metragem: form.metragem,
        proprietario: form.proprietario,
        inquilino: form.inquilino,
        tipoImovel: form.tipoImovel,
      },
      status: "Em andamento",
      anexosParecer: [],
    });
  }

  const canSubmit = form.endereco.trim() && form.vistoriador.trim();

  return (
    <div className="min-h-full">
      <div className="topbar px-6 py-5 flex items-center gap-3">
        <button onClick={onCancel} className="btn-ghost rounded-full p-2"><ArrowLeft size={18} /></button>
        <h1 className="display text-lg font-bold">Nova vistoria</h1>
      </div>
      <div className="max-w-2xl mx-auto px-6 py-8">
        {modelKey && (() => {
          const modelObj = typeof modelKey === "string" ? PROPERTY_MODELS[modelKey] : modelKey;
          if (!modelObj) return null;
          return (
            <div className="rounded-xl px-4 py-3 text-xs flex items-center justify-between gap-2 mb-4" style={{ background: "var(--card-alt)", border: "1px solid var(--accent)" }}>
              <span style={{ color: "var(--ink-strong)" }}>Modelo <strong>{modelObj.label}</strong> selecionado — {Object.keys(modelObj.ambientes || {}).length} ambientes serão criados automaticamente.</span>
              <button onClick={() => setModelKey(null)} className="btn-ghost rounded-full px-2.5 py-1 shrink-0">Começar em branco</button>
            </div>
          );
        })()}

        <div className="card p-6 mb-4">
          <h2 className="display text-sm font-bold mb-4 flex items-center gap-2"><Camera size={15} /> Foto do imóvel</h2>
          {capaFoto ? (
            <div className="relative w-fit">
              <img src={capaFoto.src} alt="Capa" style={{ width: 160, height: 110, objectFit: "cover", borderRadius: 12, border: "1px solid var(--line)" }} />
              <button onClick={() => setCapaFoto(null)} className="absolute -top-2 -right-2 rounded-full bg-black/60 text-white flex items-center justify-center" style={{ width: 18, height: 18 }}><X size={11} /></button>
            </div>
          ) : (
            <button onClick={() => capaFileRef.current?.click()} className="btn-ghost rounded-2xl flex flex-col items-center justify-center gap-1 text-xs" style={{ width: 160, height: 110 }}><Camera size={18} /> Adicionar foto</button>
          )}
          <input ref={capaFileRef} type="file" accept="image/*" className="hidden" onChange={handleCapaUpload} />
        </div>

        <div className="card p-6 mb-4">
          <h2 className="display text-sm font-bold mb-4 flex items-center gap-2"><Calendar size={15} /> Dados gerais</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label block mb-1.5">Tipo de vistoria</label>
              <select className="select w-full px-4 py-2.5 text-sm" value={form.tipo} onChange={(e) => set("tipo", e.target.value)}>
                <option>Entrada</option><option>Saída</option><option>Manutenção</option><option>Rotina</option><option>Captação</option><option>Periódica</option>
              </select>
            </div>
            <div>
              <label className="label block mb-1.5">Data da vistoria</label>
              <input type="date" className="input w-full px-4 py-2.5 text-sm" value={form.dataVistoria} onChange={(e) => set("dataVistoria", e.target.value)} />
            </div>
            <div className="col-span-2">
              <label className="label block mb-1.5">Vistoriador responsável</label>
              <input className="input w-full px-4 py-2.5 text-sm" placeholder="Nome do vistoriador" value={form.vistoriador} onChange={(e) => set("vistoriador", e.target.value)} />
            </div>
            <div className="col-span-2">
              <label className="label block mb-1.5">Situação do imóvel</label>
              <div className="flex gap-2 flex-wrap">
                {["Vazio", "Mobiliado", "Semi-mobiliado"].map((op) => (
                  <button key={op} type="button" onClick={() => set("mobiliario", op)} className={`tab-btn px-4 py-2 text-sm ${form.mobiliario === op ? "active" : ""}`}>{op}</button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="card p-6 mb-6">
          <h2 className="display text-sm font-bold flex items-center gap-2 mb-4"><Building2 size={15} /> Dados do imóvel</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label block mb-1.5">CEP</label>
              <input className="input w-full px-4 py-2.5 text-sm" placeholder="00000-000" value={form.cep} onChange={(e) => set("cep", e.target.value)} onBlur={handleCepBlur} maxLength={9} />
              {cepStatus === "loading" && <p className="text-xs mt-1 flex items-center gap-1" style={{ color: "var(--ink-soft)" }}><Loader2 size={11} className="animate-spin" /> Buscando endereço...</p>}
              {cepStatus === "ok" && <p className="text-xs mt-1" style={{ color: "var(--good)" }}>Endereço preenchido automaticamente</p>}
              {cepStatus === "error" && <p className="text-xs mt-1" style={{ color: "var(--bad)" }}>CEP não encontrado, preencha manualmente</p>}
            </div>
            <div>
              <label className="label block mb-1.5">Metragem do imóvel</label>
              <input className="input w-full px-4 py-2.5 text-sm" placeholder="Ex: 65 m²" value={form.metragem} onChange={(e) => set("metragem", e.target.value)} />
            </div>
            <div className="col-span-2">
              <label className="label block mb-1.5">Endereço (rua/avenida)</label>
              <input className="input w-full px-4 py-2.5 text-sm" placeholder="Rua, avenida..." value={form.endereco} onChange={(e) => set("endereco", e.target.value)} />
            </div>
            <div>
              <label className="label block mb-1.5">Número</label>
              <input className="input w-full px-4 py-2.5 text-sm" placeholder="Nº" value={form.numero} onChange={(e) => set("numero", e.target.value)} />
            </div>
            <div>
              <label className="label block mb-1.5">Complemento (opcional)</label>
              <input className="input w-full px-4 py-2.5 text-sm" placeholder="Apto, bloco..." value={form.complemento} onChange={(e) => set("complemento", e.target.value)} />
            </div>
            <div>
              <label className="label block mb-1.5">Bairro</label>
              <input className="input w-full px-4 py-2.5 text-sm" placeholder="Bairro" value={form.bairro} onChange={(e) => set("bairro", e.target.value)} />
            </div>
            <div>
              <label className="label block mb-1.5">Cidade</label>
              <input className="input w-full px-4 py-2.5 text-sm" placeholder="Cidade" value={form.cidade} onChange={(e) => set("cidade", e.target.value)} />
            </div>
            <div>
              <label className="label block mb-1.5">Estado</label>
              <input className="input w-full px-4 py-2.5 text-sm" placeholder="UF" maxLength={2} value={form.estado} onChange={(e) => set("estado", e.target.value.toUpperCase())} />
            </div>
            <div>
              <label className="label block mb-1.5">Tipo de imóvel</label>
              <select className="select w-full px-4 py-2.5 text-sm" value={form.tipoImovel} onChange={(e) => set("tipoImovel", e.target.value)}>
                <option>Apartamento</option><option>Casa</option><option>Kitnet</option><option>Comercial</option><option>Sala comercial</option><option>Galpão</option>
              </select>
            </div>
            <div>
              <label className="label block mb-1.5">Proprietário</label>
              <input className="input w-full px-4 py-2.5 text-sm" placeholder="Nome do proprietário" value={form.proprietario} onChange={(e) => set("proprietario", e.target.value)} />
            </div>
            <div className="col-span-2">
              <label className="label block mb-1.5">Inquilino / responsável</label>
              <input className="input w-full px-4 py-2.5 text-sm" placeholder="Nome do inquilino (opcional)" value={form.inquilino} onChange={(e) => set("inquilino", e.target.value)} />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button onClick={onCancel} className="btn-ghost rounded-full px-5 py-2.5 text-sm">Cancelar</button>
          <button disabled={!canSubmit} onClick={submit} className="btn-primary rounded-full px-5 py-2.5 text-sm">Criar vistoria e continuar</button>
        </div>
      </div>
    </div>
  );
}

// ============================================
// COMPONENTE: DetailView (COM ANEXOS NO PARECER)
// ============================================

function DetailView({ inspection, onBack, onUpdate, customModels = [], allInspections = [], uploadToSupabase }) {
  const [showReport, setShowReport] = useState(false);
  const [templateOpen, setTemplateOpen] = useState(false);
  const [tab, setTab] = useState("ambientes");
  const [showQr, setShowQr] = useState(false);
  const locked = inspection.status === "Finalizada";

  function addAmbiente(nome, itensBase = []) {
    onUpdate((insp) => ({ ...insp, ambientes: [...(insp.ambientes || []), makeAmbiente(nome, itensBase)] }));
  }

  function applyModel(modelKeyOrObj) {
    const novos = ambientesFromModel(modelKeyOrObj);
    onUpdate((insp) => ({ ...insp, ambientes: [...(insp.ambientes || []), ...novos] }));
  }

  function removeAmbiente(ambId) {
    onUpdate((insp) => ({ ...insp, ambientes: (insp.ambientes || []).filter((a) => a.id !== ambId) }));
  }

  function updateAmbiente(ambId, fn) {
    onUpdate((insp) => ({ ...insp, ambientes: (insp.ambientes || []).map((a) => (a.id === ambId ? fn(a) : a)) }));
  }

  function toggleStatus() {
    onUpdate((insp) => ({ ...insp, status: insp.status === "Finalizada" ? "Em andamento" : "Finalizada" }));
  }

  // Função para adicionar anexo ao parecer
  const handleAddAnexo = async () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.onchange = async (e) => {
      const files = Array.from(e.target.files || []);
      if (files.length === 0) return;
      
      const uploads = [];
      for (const file of files) {
        try {
          const path = `inspections/${inspection.id}/parecer`;
          const url = await uploadToSupabase(file, path);
          uploads.push({ 
            name: file.name, 
            url, 
            type: file.type, 
            size: file.size,
            uploadedAt: new Date().toISOString()
          });
        } catch (error) {
          console.error('Erro ao fazer upload do anexo:', error);
          alert('Erro ao enviar anexo: ' + error.message);
        }
      }
      
      if (uploads.length > 0) {
        onUpdate((insp) => ({
          ...insp,
          anexosParecer: [...(insp.anexosParecer || []), ...uploads]
        }));
      }
    };
    input.click();
  };

  const totalItens = (inspection.ambientes || []).reduce((a, amb) => a + (amb.itens || []).length, 0);
  const avarias = (inspection.ambientes || []).reduce((a, amb) => a + (amb.itens || []).filter((it) => it.temDano).length, 0);

  if (showReport) {
    return <ReportView inspection={inspection} onUpdate={onUpdate} onClose={() => setShowReport(false)} />;
  }

  return (
    <div className="min-h-full">
      <div className="topbar px-6 py-4 flex items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-3 min-w-0">
          <button onClick={onBack} className="btn-ghost rounded-full p-2 shrink-0"><ArrowLeft size={18} /></button>
          <div className="min-w-0">
            <h1 className="display text-base font-bold truncate">{enderecoCompleto(inspection.imovel) || "Vistoria sem endereço"}</h1>
            <p className="text-xs mono" style={{ color: "var(--ink-soft)" }}>{inspection.tipo} · {fmtDate(inspection.dataVistoria)} · {inspection.vistoriador}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button onClick={() => setShowQr(true)} className="btn-ghost rounded-full p-2" title="QR do imóvel"><QrCode size={16} /></button>
          <button onClick={() => setShowReport(true)} className="btn-secondary rounded-full px-3 py-2 text-xs flex items-center gap-1.5"><FileText size={14} /> Ver laudo</button>
          <button onClick={toggleStatus} className="btn-primary rounded-full px-3 py-2 text-xs flex items-center gap-1.5">
            {locked ? <Unlock size={14} /> : <Lock size={14} />}
            {locked ? "Reabrir" : "Finalizar"}
          </button>
        </div>
      </div>

      {showQr && <QrCodeModal inspection={inspection} onClose={() => setShowQr(false)} />}

      <div className="max-w-4xl mx-auto px-6 py-6">
        <CapaFotoEditor capaFoto={inspection.capaFoto} locked={locked} onChange={(foto) => onUpdate((insp) => ({ ...insp, capaFoto: foto }))} />
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <span className="badge badge-neutral">{inspection.imovel?.tipoImovel || "—"}</span>
          <span className="badge badge-neutral">{inspection.mobiliario}</span>
          <span className="badge badge-neutral">{(inspection.ambientes || []).length} ambientes</span>
          <span className="badge badge-neutral">{totalItens} itens</span>
          {avarias > 0 && <span className="badge badge-bad">{avarias} avarias registradas</span>}
          {locked && <span className="badge badge-good flex items-center gap-1"><CheckCircle2 size={11} /> Finalizada</span>}
        </div>

        <div className="flex items-center gap-2 mb-6 no-print flex-wrap">
          <button onClick={() => setTab("ambientes")} className={`tab-btn px-4 py-2 text-sm flex items-center gap-1.5 ${tab === "ambientes" ? "active" : ""}`}><Layers size={14} /> Ambientes</button>
          <button onClick={() => setTab("medidores")} className={`tab-btn px-4 py-2 text-sm flex items-center gap-1.5 ${tab === "medidores" ? "active" : ""}`}><Gauge size={14} /> Medidores</button>
          <button onClick={() => setTab("chaves")} className={`tab-btn px-4 py-2 text-sm flex items-center gap-1.5 ${tab === "chaves" ? "active" : ""}`}><KeyRound size={14} /> Chaves</button>
          <button onClick={() => setTab("comparar")} className={`tab-btn px-4 py-2 text-sm flex items-center gap-1.5 ${tab === "comparar" ? "active" : ""}`}><GitCompare size={14} /> Comparar</button>
          <button onClick={() => setTab("parecer")} className={`tab-btn px-4 py-2 text-sm flex items-center gap-1.5 ${tab === "parecer" ? "active" : ""}`}><FileText size={14} /> Parecer Técnico</button>
        </div>

        {tab === "ambientes" && (
          <AmbientesTab inspection={inspection} locked={locked} templateOpen={templateOpen} setTemplateOpen={setTemplateOpen} addAmbiente={addAmbiente} removeAmbiente={removeAmbiente} updateAmbiente={updateAmbiente} applyModel={applyModel} customModels={customModels} />
        )}
        {tab === "medidores" && (
          <MedidoresTab medidores={inspection.medidores || {}} locked={locked} onChange={(fn) => onUpdate((insp) => ({ ...insp, medidores: fn(insp.medidores || {}) }))} />
        )}
        {tab === "chaves" && (
          <ChavesTab chaves={inspection.chaves || {}} locked={locked} onChange={(fn) => onUpdate((insp) => ({ ...insp, chaves: fn(insp.chaves || {}) }))} />
        )}
        {tab === "comparar" && (
          <ComparacaoTab inspection={inspection} allInspections={allInspections} />
        )}
        {tab === "parecer" && (
          <div className="card p-4">
            <h2 className="display text-sm font-bold mb-3">Parecer Técnico</h2>
            <p className="text-xs mb-3" style={{ color: "var(--ink-soft)" }}>Descreva aqui as observações técnicas, recomendações e considerações finais sobre a vistoria.</p>
            <TextAreaSimples disabled={locked} className="px-4 py-3" rows={6} placeholder="Digite aqui o parecer técnico da vistoria..." value={inspection.parecerTecnico || ""} onChange={(val) => onUpdate((insp) => ({ ...insp, parecerTecnico: val }))} />

            {/* ============================================ */}
            {/* ANEXOS DO PARECER TÉCNICO */}
            {/* ============================================ */}
            <div className="mt-4 pt-4 border-t border-line">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-bold" style={{ color: "var(--ink-strong)" }}>
                  📎 Anexos do Parecer
                </h4>
                {!locked && (
                  <button 
                    onClick={handleAddAnexo}
                    className="btn-secondary rounded-full px-3 py-1.5 text-xs flex items-center gap-1"
                  >
                    <Plus size={13} /> Adicionar anexo
                  </button>
                )}
              </div>

              {(inspection.anexosParecer || []).length === 0 ? (
                <p className="text-xs" style={{ color: "var(--ink-soft)" }}>
                  Nenhum anexo adicionado ao parecer técnico.
                </p>
              ) : (
                <div className="space-y-2">
                  {(inspection.anexosParecer || []).map((anexo, index) => (
                    <div key={index} className="flex items-center justify-between p-2 rounded-lg" style={{ background: "var(--card-alt)", border: "1px solid var(--line)" }}>
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        {anexo.type?.startsWith('image/') ? (
                          <ImagePlus size={18} style={{ color: "var(--accent)" }} />
                        ) : anexo.type?.startsWith('video/') ? (
                          <Video size={18} style={{ color: "var(--accent)" }} />
                        ) : anexo.type?.startsWith('application/pdf') ? (
                          <FileText size={18} style={{ color: "var(--accent)" }} />
                        ) : (
                          <FileText size={18} style={{ color: "var(--accent)" }} />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium truncate" style={{ color: "var(--ink-strong)" }}>
                            {anexo.name}
                          </p>
                          <div className="flex items-center gap-2">
                            <p className="text-[10px]" style={{ color: "var(--ink-soft)" }}>
                              {(anexo.size / 1024).toFixed(1)} KB
                            </p>
                            {anexo.uploadedAt && (
                              <p className="text-[10px]" style={{ color: "var(--ink-soft)" }}>
                                • {fmtDateTime(anexo.uploadedAt)}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <a 
                          href={anexo.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="btn-ghost rounded-full p-1.5 text-xs"
                          title="Abrir anexo"
                        >
                          <Eye size={13} />
                        </a>
                        {!locked && (
                          <button 
                            onClick={() => {
                              onUpdate((insp) => ({
                                ...insp,
                                anexosParecer: (insp.anexosParecer || []).filter((_, i) => i !== index)
                              }));
                            }}
                            className="btn-ghost rounded-full p-1.5 text-xs"
                            title="Remover anexo"
                            style={{ borderColor: "var(--bad)" }}
                          >
                            <Trash2 size={13} style={{ color: "var(--bad)" }} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
// ============================================
// COMPONENTE: CapaFotoEditor
// ============================================

function CapaFotoEditor({ capaFoto, locked, onChange }) {
  const fileRef = useRef(null);
  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const src = await fileToDataURL(file);
    onChange({ src, date: new Date().toISOString() });
    e.target.value = "";
  }
  return (
    <div className="mb-4 no-print">
      {capaFoto ? (
        <div className="relative w-fit">
          <img src={capaFoto.src} alt="Foto do imóvel" style={{ width: 140, height: 95, objectFit: "cover", borderRadius: 12, border: "1px solid var(--line)" }} />
          {capaFoto.date && <span className="photo-date" style={{ borderRadius: "0 0 12px 12px" }}>{fmtDateTime(capaFoto.date)}</span>}
          {!locked && <button onClick={() => onChange(null)} className="absolute -top-2 -right-2 rounded-full bg-black/60 text-white flex items-center justify-center" style={{ width: 18, height: 18 }}><X size={11} /></button>}
        </div>
      ) : (
        !locked && <button onClick={() => fileRef.current?.click()} className="btn-ghost rounded-2xl flex items-center justify-center gap-1.5 text-xs px-4 py-3"><Camera size={15} /> Adicionar foto do imóvel</button>
      )}
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleUpload} />
    </div>
  );
}

// ============================================
// COMPONENTE: SaveIndicator
// ============================================

function SaveIndicator({ state }) {
  if (state === "idle") return null;
  const map = {
    saving: { icon: <Loader2 size={13} className="animate-spin" />, text: "Salvando..." },
    saved: { icon: <Cloud size={13} />, text: "Salvo" },
    error: { icon: <CloudOff size={13} />, text: "Erro ao salvar" },
  };
  const { icon, text } = map[state] || map.saved;
  return <span className="text-xs opacity-70 flex items-center gap-1.5">{icon} {text}</span>;
}
// ============================================
// COMPONENTE: CalendarWidget (COM AGENDAMENTO VISUAL)
// ============================================

const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const DIAS_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function CalendarWidget({ 
  inspections, 
  dateFilter, 
  setDateFilter, 
  onHide,
  diasAgendados = [],           // ← NOVO
  onAgendarDia,                 // ← NOVO
  onRemoverAgendamento,         // ← NOVO
  onOpenVistoria                // ← NOVO
}) {
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });
  const [selectedDate, setSelectedDate] = useState(null);
  const [viewMode, setViewMode] = useState('dia');
  const [showAgendar, setShowAgendar] = useState(false);
  const [novaVistoriaData, setNovaVistoriaData] = useState('');

  // ============================================
  // CONTAR VISTORIAS POR DATA
  // ============================================
  const countsByDate = {};
  const inspectionsByDate = {};
  inspections.forEach((i) => {
    if (!i.dataVistoria) return;
    countsByDate[i.dataVistoria] = (countsByDate[i.dataVistoria] || 0) + 1;
    if (!inspectionsByDate[i.dataVistoria]) inspectionsByDate[i.dataVistoria] = [];
    inspectionsByDate[i.dataVistoria].push(i);
  });

  // ============================================
  // DADOS DO MÊS
  // ============================================
  const firstOfMonth = new Date(cursor.year, cursor.month, 1);
  const startWeekday = firstOfMonth.getDay();
  const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();
  const todayIso = todayISO();

  const cells = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  function isoFor(day) {
    return `${cursor.year}-${String(cursor.month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  }

  function changeMonth(delta) {
    setCursor((c) => {
      let m = c.month + delta;
      let y = c.year;
      if (m < 0) { m = 11; y -= 1; }
      if (m > 11) { m = 0; y += 1; }
      return { year: y, month: m };
    });
    setSelectedDate(null);
    setShowAgendar(false);
  }

  // ============================================
  // VISTORIAS DO DIA SELECIONADO
  // ============================================
  const getVistoriasDoDia = (iso) => {
    return inspectionsByDate[iso] || [];
  };

  // ============================================
  // ESTATÍSTICAS DO MÊS (SEM AVARIAS)
  // ============================================
  const getEstatisticasMes = () => {
    const mesAtual = `${cursor.year}-${String(cursor.month + 1).padStart(2, "0")}`;
    const vistoriasMes = inspections.filter(i => i.dataVistoria?.startsWith(mesAtual));
    
    const total = vistoriasMes.length;
    const finalizadas = vistoriasMes.filter(i => i.status === 'Finalizada').length;
    const andamento = vistoriasMes.filter(i => i.status === 'Em andamento').length;
    const diasComVistoria = new Set(vistoriasMes.map(i => i.dataVistoria)).size;

    const porDia = {};
    vistoriasMes.forEach(i => {
      const dia = i.dataVistoria?.split('-')[2];
      if (dia) {
        porDia[dia] = (porDia[dia] || 0) + 1;
      }
    });

    return { total, finalizadas, andamento, diasComVistoria, porDia };
  };

  // ============================================
  // ESTATÍSTICAS DO ANO (SEM AVARIAS)
  // ============================================
  const getEstatisticasAno = () => {
    const anoAtual = String(cursor.year);
    const vistoriasAno = inspections.filter(i => i.dataVistoria?.startsWith(anoAtual));
    
    const total = vistoriasAno.length;
    const finalizadas = vistoriasAno.filter(i => i.status === 'Finalizada').length;
    const andamento = vistoriasAno.filter(i => i.status === 'Em andamento').length;
    const mesesComVistoria = new Set(vistoriasAno.map(i => i.dataVistoria?.slice(0, 7))).size;

    const porMes = {};
    vistoriasAno.forEach(i => {
      const mes = i.dataVistoria?.slice(0, 7);
      if (mes) {
        porMes[mes] = (porMes[mes] || 0) + 1;
      }
    });

    return { total, finalizadas, andamento, mesesComVistoria, porMes };
  };

  // ============================================
  // VERIFICAR SE UM DIA ESTÁ AGENDADO
  // ============================================
  const isDiaAgendado = (iso) => {
    return diasAgendados.includes(iso);
  };

  // ============================================
  // SELECIONAR DATA
  // ============================================
  const handleDateClick = (iso) => {
    setSelectedDate(iso);
    setDateFilter(iso);
    setShowAgendar(false);
    
    // Se tiver vistoria neste dia, abre automaticamente
    const vistorias = getVistoriasDoDia(iso);
    if (vistorias.length > 0) {
      // Se tiver vistoria, abre a primeira
      if (onOpenVistoria) {
        onOpenVistoria(vistorias[0].id);
      }
    }
  };

  // ============================================
  // LIMPAR FILTRO
  // ============================================
  const clearFilter = () => {
    setSelectedDate(null);
    setDateFilter(null);
    setShowAgendar(false);
  };

  // ============================================
  // AGENDAR DIA (APENAS MARCAR NO CALENDÁRIO)
  // ============================================
  const handleAgendar = () => {
    if (!novaVistoriaData) {
      alert('Selecione uma data para agendar.');
      return;
    }
    
    if (onAgendarDia) {
      onAgendarDia(novaVistoriaData);
      setShowAgendar(false);
      setNovaVistoriaData('');
    }
  };

  // ============================================
  // REMOVER AGENDAMENTO
  // ============================================
  const handleRemoverAgendamento = (data) => {
    if (window.confirm(`Remover agendamento do dia ${fmtDate(data)}?`)) {
      if (onRemoverAgendamento) {
        onRemoverAgendamento(data);
      }
    }
  };

  // ============================================
  // RENDER
  // ============================================
  const estatisticasMes = getEstatisticasMes();
  const estatisticasAno = getEstatisticasAno();

  return (
    <div className="card p-4 mb-6 no-print">
      {/* CABEÇALHO */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <button onClick={() => changeMonth(-1)} className="btn-ghost rounded-full p-2 hover:bg-white/10 transition-colors">
            <ChevronLeft size={20} />
          </button>
          <h3 className="display text-base font-bold" style={{ minWidth: 140, textAlign: "center" }}>
            {MESES[cursor.month]} {cursor.year}
          </h3>
          <button onClick={() => changeMonth(1)} className="btn-ghost rounded-full p-2 hover:bg-white/10 transition-colors">
            <ChevronRight size={20} />
          </button>
        </div>
        <div className="flex items-center gap-2">
          {/* BOTÃO AGENDAR */}
          <button
            onClick={() => {
              setShowAgendar(!showAgendar);
              if (!showAgendar) {
                const dataInicial = selectedDate || todayISO();
                setNovaVistoriaData(dataInicial);
              }
            }}
            className="btn-primary rounded-full px-3 py-1.5 text-xs flex items-center gap-1"
          >
            <Calendar size={14} /> Agendar
          </button>
          {selectedDate && (
            <button onClick={clearFilter} className="btn-ghost rounded-full px-3 py-1.5 text-xs">
              ✕ Limpar
            </button>
          )}
          <button onClick={onHide} className="btn-ghost rounded-full px-3 py-1.5 text-xs flex items-center gap-1">
            <EyeOff size={14} /> Ocultar
          </button>
        </div>
      </div>

      {/* FORMULÁRIO DE AGENDAMENTO */}
      {showAgendar && (
        <div className="mb-4 p-3 rounded-xl" style={{ background: "var(--card-alt)", border: "1px solid var(--accent)" }}>
          <div className="flex items-center gap-3 flex-wrap">
            <label className="text-sm font-medium" style={{ color: "var(--ink-strong)" }}>
              📅 Agendar data:
            </label>
            <input
              type="date"
              className="input px-3 py-1.5 text-sm"
              value={novaVistoriaData}
              onChange={(e) => setNovaVistoriaData(e.target.value)}
            />
            <button
              onClick={handleAgendar}
              className="btn-primary rounded-full px-4 py-1.5 text-sm"
            >
              ✅ Marcar
            </button>
            <button
              onClick={() => setShowAgendar(false)}
              className="btn-ghost rounded-full px-3 py-1.5 text-sm"
            >
              Cancelar
            </button>
          </div>
          <p className="text-xs mt-2" style={{ color: "var(--ink-soft)" }}>
            💡 A data será marcada no calendário como "Agendada".
          </p>
        </div>
      )}

      {/* ABAS */}
      <div className="flex gap-2 mb-4">
        <button onClick={() => setViewMode('dia')} className={`tab-btn px-4 py-1.5 text-xs flex items-center gap-1 ${viewMode === 'dia' ? 'active' : ''}`}>
          📅 Dia
        </button>
        <button onClick={() => setViewMode('mes')} className={`tab-btn px-4 py-1.5 text-xs flex items-center gap-1 ${viewMode === 'mes' ? 'active' : ''}`}>
          📊 Mês
        </button>
        <button onClick={() => setViewMode('ano')} className={`tab-btn px-4 py-1.5 text-xs flex items-center gap-1 ${viewMode === 'ano' ? 'active' : ''}`}>
          📈 Ano
        </button>
      </div>

      {/* ABA: DIA */}
      {viewMode === 'dia' && (
        <>
          <div className="grid grid-cols-7 gap-1 mb-2">
            {DIAS_SEMANA.map((d, i) => (
              <div key={i} className="text-center text-xs font-semibold py-1" style={{ color: "var(--ink-soft)" }}>
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {cells.map((day, idx) => {
              if (day === null) return <div key={idx} className="p-1" />;
              const iso = isoFor(day);
              const count = countsByDate[iso] || 0;
              const isToday = iso === todayIso;
              const isSelected = selectedDate === iso;
              const hasVistorias = count > 0;
              const isAgendado = isDiaAgendado(iso);
              
              return (
                <button
                  key={idx}
                  onClick={() => handleDateClick(iso)}
                  className={`relative rounded-lg py-2 text-sm font-medium transition-all ${
                    isSelected ? 'btn-primary' : 'hover:bg-white/5'
                  } ${isToday && !isSelected ? 'border-2 border-accent' : ''}`}
                  style={{
                    ...(isSelected && { background: "var(--accent)", color: "#F3E4E7" }),
                    ...(isToday && !isSelected && { borderColor: "var(--accent)" }),
                  }}
                >
                  <span>{day}</span>
                  
                  {/* Bolinha de Vistoria (verde) */}
                  {hasVistorias && (
                    <span
                      className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full"
                      style={{ background: isSelected ? "#F3E4E7" : "var(--good)" }}
                    />
                  )}
                  
                  {/* Destaque de AGENDADO (amarelo/laranja) */}
                  {isAgendado && !hasVistorias && (
                    <span
                      className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full animate-pulse"
                      style={{ background: "#FF9800", boxShadow: "0 0 8px rgba(255,152,0,0.6)" }}
                    />
                  )}
                  
                  {/* Se tiver vistoria E agendado, mostra os dois */}
                  {hasVistorias && isAgendado && (
                    <span
                      className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full"
                      style={{ background: "#FF9800", boxShadow: "0 0 8px rgba(255,152,0,0.6)" }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* LEGENDA ATUALIZADA */}
          <div className="flex items-center gap-4 mt-4 pt-3 border-t border-line text-xs flex-wrap">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ background: "var(--good)" }} />
              <span style={{ color: "var(--ink-soft)" }}>Vistoria concluída</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: "#FF9800", boxShadow: "0 0 8px rgba(255,152,0,0.6)" }} />
              <span style={{ color: "var(--ink-soft)" }}>Agendado</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ background: "var(--accent)" }} />
              <span style={{ color: "var(--ink-soft)" }}>Selecionado</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full border-2 border-accent" />
              <span style={{ color: "var(--ink-soft)" }}>Hoje</span>
            </div>
          </div>

          {/* VISTORIAS DO DIA */}
          {selectedDate && (
            <div className="mt-4 pt-3 border-t border-line">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-bold" style={{ color: "var(--ink-strong)" }}>
                  📋 {fmtDate(selectedDate)}
                </h4>
                {isDiaAgendado(selectedDate) && (
                  <button
                    onClick={() => handleRemoverAgendamento(selectedDate)}
                    className="text-xs px-2 py-1 rounded-full"
                    style={{ background: "rgba(255,152,0,0.2)", color: "#FF9800" }}
                  >
                    ✕ Remover agendamento
                  </button>
                )}
              </div>
              
              {getVistoriasDoDia(selectedDate).length === 0 ? (
                <div className="p-3 rounded-xl text-center" style={{ background: "var(--card-alt)", border: "1px dashed var(--line)" }}>
                  {isDiaAgendado(selectedDate) ? (
                    <div>
                      <p className="text-sm" style={{ color: "var(--ink-soft)" }}>
                        📌 Dia agendado! Clique em <strong>"Nova vistoria"</strong> para preencher.
                      </p>
                      <button
                        onClick={() => {
                          // Fecha o calendário e abre nova vistoria
                          onHide();
                          // A função onNew deve ser chamada no App
                          if (window.startNew) window.startNew(null, selectedDate);
                        }}
                        className="btn-primary rounded-full px-4 py-1.5 text-xs mt-2"
                      >
                        📝 Fazer vistoria agora
                      </button>
                    </div>
                  ) : (
                    <p className="text-sm" style={{ color: "var(--ink-soft)" }}>
                      Nenhuma vistoria neste dia.
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {getVistoriasDoDia(selectedDate).map((insp) => (
                    <div
                      key={insp.id}
                      className="p-3 rounded-xl flex items-center justify-between cursor-pointer hover:bg-white/5 transition-colors"
                      style={{ background: "var(--card-alt)", border: "1px solid var(--line)" }}
                      onClick={() => {
                        if (onOpenVistoria) onOpenVistoria(insp.id);
                      }}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm" style={{ color: "var(--ink-strong)" }}>
                          {enderecoCompleto(insp.imovel) || "Endereço não informado"}
                        </p>
                        <p className="text-xs" style={{ color: "var(--ink-soft)" }}>
                          {insp.tipo} · {insp.vistoriador || "Sem vistoriador"}
                        </p>
                      </div>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          insp.status === "Finalizada"
                            ? "bg-green-500/20 text-green-500"
                            : "bg-yellow-500/20 text-yellow-500"
                        }`}
                      >
                        {insp.status || "Em andamento"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* ABA: MÊS */}
      {viewMode === 'mes' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <div className="p-3 rounded-lg text-center" style={{ background: "var(--card-alt)", border: "1px solid var(--line)" }}>
              <div className="text-2xl font-bold" style={{ color: "var(--accent)" }}>{estatisticasMes.total}</div>
              <div className="text-xs" style={{ color: "var(--ink-soft)" }}>Total no mês</div>
            </div>
            <div className="p-3 rounded-lg text-center" style={{ background: "var(--card-alt)", border: "1px solid var(--line)" }}>
              <div className="text-2xl font-bold text-green-500">{estatisticasMes.finalizadas}</div>
              <div className="text-xs" style={{ color: "var(--ink-soft)" }}>Finalizadas</div>
            </div>
            <div className="p-3 rounded-lg text-center" style={{ background: "var(--card-alt)", border: "1px solid var(--line)" }}>
              <div className="text-2xl font-bold text-yellow-500">{estatisticasMes.andamento}</div>
              <div className="text-xs" style={{ color: "var(--ink-soft)" }}>Em andamento</div>
            </div>
          </div>

          <div className="p-3 rounded-lg" style={{ background: "var(--card-alt)", border: "1px solid var(--line)" }}>
            <p className="text-sm" style={{ color: "var(--ink-strong)" }}>
              📅 {estatisticasMes.diasComVistoria} dias com vistorias neste mês
            </p>
            <div className="flex flex-wrap gap-1 mt-2">
              {Object.entries(estatisticasMes.porDia).map(([dia, count]) => (
                <span key={dia} className="text-xs px-2 py-1 rounded-full" style={{ background: "var(--accent)", color: "#F3E4E7" }}>
                  {dia} ({count})
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ABA: ANO */}
      {viewMode === 'ano' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <div className="p-3 rounded-lg text-center" style={{ background: "var(--card-alt)", border: "1px solid var(--line)" }}>
              <div className="text-2xl font-bold" style={{ color: "var(--accent)" }}>{estatisticasAno.total}</div>
              <div className="text-xs" style={{ color: "var(--ink-soft)" }}>Total no ano</div>
            </div>
            <div className="p-3 rounded-lg text-center" style={{ background: "var(--card-alt)", border: "1px solid var(--line)" }}>
              <div className="text-2xl font-bold text-green-500">{estatisticasAno.finalizadas}</div>
              <div className="text-xs" style={{ color: "var(--ink-soft)" }}>Finalizadas</div>
            </div>
            <div className="p-3 rounded-lg text-center" style={{ background: "var(--card-alt)", border: "1px solid var(--line)" }}>
              <div className="text-2xl font-bold text-yellow-500">{estatisticasAno.andamento}</div>
              <div className="text-xs" style={{ color: "var(--ink-soft)" }}>Em andamento</div>
            </div>
          </div>

          <div className="p-3 rounded-lg" style={{ background: "var(--card-alt)", border: "1px solid var(--line)" }}>
            <p className="text-sm" style={{ color: "var(--ink-strong)" }}>
              📅 {estatisticasAno.mesesComVistoria} meses com vistorias neste ano
            </p>
            <div className="flex flex-wrap gap-1 mt-2">
              {Object.entries(estatisticasAno.porMes).map(([mes, count]) => {
                const [ano, mesNum] = mes.split('-');
                const nomeMes = MESES[parseInt(mesNum) - 1];
                return (
                  <span key={mes} className="text-xs px-2 py-1 rounded-full" style={{ background: "var(--accent)", color: "#F3E4E7" }}>
                    {nomeMes} ({count})
                  </span>
                );
              })}
            </div>
          </div>

          <div className="p-3 rounded-lg" style={{ background: "var(--card-alt)", border: "1px solid var(--line)" }}>
            <p className="text-xs mb-2" style={{ color: "var(--ink-soft)" }}>📊 Distribuição mensal</p>
            <div className="flex items-end gap-1 h-20">
              {MESES.map((nome, i) => {
                const mesKey = `${cursor.year}-${String(i + 1).padStart(2, '0')}`;
                const count = estatisticasAno.porMes[mesKey] || 0;
                const maxCount = Math.max(1, ...Object.values(estatisticasAno.porMes));
                const height = (count / maxCount) * 80;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center">
                    <div
                      className="w-full rounded-t transition-all"
                      style={{
                        height: `${height}px`,
                        background: count > 0 ? "var(--accent)" : "var(--line)",
                        minHeight: count > 0 ? '4px' : '0px',
                      }}
                    />
                    <span className="text-[8px] mt-1" style={{ color: "var(--ink-soft)" }}>{nome.slice(0, 3)}</span>
                    {count > 0 && (
                      <span className="text-[8px] font-bold" style={{ color: "var(--accent)" }}>{count}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TOTAL GERAL */}
      <div className="mt-3 pt-3 border-t border-line text-xs flex justify-between" style={{ color: "var(--ink-faint)" }}>
        <span>{inspections.length} vistorias no total</span>
        <span>{diasAgendados.length} dias agendados</span>
      </div>
    </div>
  );
}
// ============================================
// COMPONENTE: AmbientesTab
// ============================================

function AmbientesTab({ inspection, locked, templateOpen, setTemplateOpen, addAmbiente, removeAmbiente, updateAmbiente, applyModel, customModels = [] }) {
  return (
    <>
      {!locked && (
        <div className="mb-6 relative">
          <button onClick={() => setTemplateOpen((v) => !v)} className="btn-secondary rounded-full px-4 py-2.5 text-sm flex items-center gap-2"><Layers size={16} /> Adicionar ambiente <ChevronDown size={14} className={templateOpen ? "rotate-180" : ""} /></button>
          {templateOpen && (
            <div className="card absolute z-10 mt-2 p-2 w-80 shadow-lg" style={{ maxHeight: 420, overflowY: "auto" }}>
              <p className="label px-3 pt-1 pb-1.5">Ambiente único</p>
              {Object.entries(TEMPLATES).map(([nome, itens]) => (
                <button key={nome} onClick={() => { addAmbiente(nome, itens); setTemplateOpen(false); }} className="w-full text-left px-3 py-2 rounded-xl text-sm hover:bg-white/5 flex items-center justify-between" style={{ color: "var(--ink-strong)" }}>
                  <span>{nome}</span><span className="text-xs mono" style={{ color: "var(--ink-soft)" }}>{itens.length} itens</span>
                </button>
              ))}
              <div className="divider my-1" />
              <button onClick={() => { const nome = prompt("Nome do ambiente personalizado:"); if (nome && nome.trim()) { addAmbiente(nome.trim(), []); } setTemplateOpen(false); }} className="w-full text-left px-3 py-2 rounded-xl text-sm hover:bg-white/5 flex items-center gap-2" style={{ color: "var(--accent)" }}><Plus size={14} /> Ambiente personalizado</button>
              <div className="divider my-1" />
              <p className="label px-3 pt-1 pb-1.5">Aplicar modelo pronto (vários ambientes)</p>
              {Object.entries(PROPERTY_MODELS).map(([key, model]) => (
                <button key={key} onClick={() => { applyModel(key); setTemplateOpen(false); }} className="w-full text-left px-3 py-2 rounded-xl text-sm hover:bg-white/5 flex items-center justify-between" style={{ color: "var(--ink-strong)" }}>
                  <span>{model.label}</span><span className="text-xs mono" style={{ color: "var(--ink-soft)" }}>{Object.keys(model.ambientes).length} ambientes</span>
                </button>
              ))}
              {customModels.map((model) => (
                <button key={model.id} onClick={() => { applyModel(model); setTemplateOpen(false); }} className="w-full text-left px-3 py-2 rounded-xl text-sm hover:bg-white/5 flex items-center justify-between" style={{ color: "var(--ink-strong)" }}>
                  <span>{model.label} <span style={{ color: "var(--ink-faint)" }}>(meu modelo)</span></span><span className="text-xs mono" style={{ color: "var(--ink-soft)" }}>{Object.keys(model.ambientes).length} ambientes</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      {!inspection.ambientes || inspection.ambientes.length === 0 ? (
        <div className="card p-10 text-center"><MapPin size={30} className="mx-auto mb-2" style={{ color: "var(--ink-soft)" }} /><p className="text-sm" style={{ color: "var(--ink-soft)" }}>Nenhum ambiente adicionado. Use um modelo pronto ou crie um ambiente personalizado.</p></div>
      ) : (
        <div className="grid gap-4">
          {inspection.ambientes.map((amb, idx) => (
            <AmbienteCard key={amb.id} ambiente={amb} numero={idx + 1} locked={locked} onRemove={() => removeAmbiente(amb.id)} onChange={(fn) => updateAmbiente(amb.id, fn)} />
          ))}
        </div>
      )}
    </>
  );
}

// ============================================
// COMPONENTE: AmbienteCard
// ============================================

function AmbienteCard({ ambiente, numero, locked, onRemove, onChange }) {
  const [open, setOpen] = useState(false);

  function addItem() {
    const nome = prompt("Nome do item:");
    if (!nome || !nome.trim()) return;
    onChange((a) => ({ ...a, itens: [...(a.itens || []), makeItem(nome.trim())] }));
  }

  function updateItem(itemId, fn) {
    onChange((a) => ({ ...a, itens: (a.itens || []).map((it) => (it.id === itemId ? fn(it) : it)) }));
  }

  function removeItem(itemId) {
    onChange((a) => ({ ...a, itens: (a.itens || []).filter((it) => it.id !== itemId) }));
  }

  const avariasAmb = (ambiente.itens || []).filter((i) => i.temDano).length;

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 cursor-pointer" style={{ background: "var(--card-alt)" }} onClick={() => setOpen((v) => !v)}>
        {open ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        {numero && <span className="mono font-bold flex items-center justify-center rounded-full shrink-0" style={{ width: 22, height: 22, fontSize: 11, background: "var(--accent)", color: "#F3E4E7" }}>{String(numero).padStart(2, "0")}</span>}
        <h3 className="display font-semibold text-sm flex-1">{ambiente.nome}</h3>
        <span className="text-xs mono" style={{ color: "var(--ink-soft)" }}>{(ambiente.itens || []).length} itens</span>
        {avariasAmb > 0 && <span className="badge badge-bad">{avariasAmb} avarias</span>}
        {!locked && <button onClick={(e) => { e.stopPropagation(); onRemove(); }} className="btn-ghost rounded-full p-1.5"><Trash2 size={13} /></button>}
      </div>
      {open && (
        <div className="p-4">
          <div className="grid gap-3">
            {(ambiente.itens || []).map((item) => (
              <ItemRow key={item.id} item={item} locked={locked} onChange={(fn) => updateItem(item.id, fn)} onRemove={() => removeItem(item.id)} />
            ))}
          </div>
          {!locked && <button onClick={addItem} className="btn-ghost rounded-full px-3 py-2 text-xs mt-3 flex items-center gap-1.5"><Plus size={13} /> Adicionar item</button>}
        </div>
      )}
    </div>
  );
}

// ============================================
// COMPONENTE: ItemRow
// ============================================

function ItemRow({ item, locked, onChange, onRemove }) {
  const campos = item.campos || {};
  const config = getItemConfig(item.nome);
  const [uploading, setUploading] = useState(false);

  async function handleAddPhotos(files) {
    setUploading(true);
    try {
      const inspectionId = window.currentInspectionId || 'temp';
      const path = `inspections/${inspectionId}/items/${item.id}`;
      const compressedFiles = [];
      for (const file of files) {
        if (file && file.type && file.type.startsWith('image/')) {
          const compressed = await compressImage(file, 1200, 1200, 0.7);
          compressedFiles.push(compressed);
        } else {
          compressedFiles.push(file);
        }
      }
      const results = await uploadMultipleToSupabase(compressedFiles, path);
      const photos = results.map((url) => ({ src: url, date: new Date().toISOString(), type: 'image' }));
      onChange((it) => ({ ...it, fotos: [...(it.fotos || []), ...photos] }));
    } catch (error) {
      console.error('Erro no upload:', error);
      alert('Erro ao enviar fotos. Tente novamente.');
    } finally {
      setUploading(false);
    }
  }

  function removePhoto(idx) {
    onChange((it) => ({ ...it, fotos: (it.fotos || []).filter((_, i) => i !== idx) }));
  }

  function updateCampo(key, value) {
    onChange((it) => ({ ...it, campos: { ...(it.campos || {}), [key]: value } }));
  }

  return (
    <div className="p-4 rounded-2xl" style={{ border: "1px solid var(--line)", background: "var(--card-alt)" }}>
      <div className="flex items-center justify-between gap-3 flex-wrap mb-3">
        <span className="font-semibold text-base" style={{ color: "var(--ink-strong)" }}>{item.nome}</span>
        {!locked && <button onClick={onRemove} className="btn-ghost rounded-full p-1.5"><Trash2 size={13} /></button>}
      </div>
      <div className="flex gap-2 flex-wrap mb-2">
        {ESTADOS.map((e) => (
          <button key={e} disabled={locked} onClick={() => onChange((it) => ({ ...it, estado: e, semTeste: false }))} className={`estado-btn px-4 py-2 ${!item.semTeste && item.estado === e ? `active-${e}` : ""}`}>{e}</button>
        ))}
      </div>
      <div className="flex gap-2 flex-wrap mb-3">
        <button disabled={locked} onClick={() => onChange((it) => ({ ...it, semTeste: !it.semTeste }))} className={`estado-btn px-4 py-2 ${item.semTeste ? "active-semteste" : ""}`}>Sem teste</button>
      </div>
      <div className="grid grid-cols-1 gap-1 mb-3">
        {config.campos.map((campo) => (
          <DetalhesSelector key={campo.key} categoria={campo.categoria} label={campo.label} selected={campos[campo.key] ? campos[campo.key].split(", ") : []} onChange={(val) => updateCampo(campo.key, val.join(", "))} locked={locked} />
        ))}
      </div>
      {config.temQuantidade && (
        <CampoQuantidade value={item.quantidade || ""} onChange={(val) => onChange((it) => ({ ...it, quantidade: String(val) }))} locked={locked} label={config.quantidadeLabel || "Quantidade"} />
      )}
      <TextAreaSimples disabled={locked} className="px-4 py-2.5 mt-2" rows={2} placeholder="Observação..." value={item.observacoes} onChange={(val) => onChange((it) => ({ ...it, observacoes: val }))} />
      <label className="flex items-center gap-2 mt-3 text-sm cursor-pointer select-none">
        <input type="checkbox" disabled={locked} checked={item.temDano} onChange={(e) => onChange((it) => ({ ...it, temDano: e.target.checked }))} />
        <span className="flex items-center gap-1" style={{ color: item.temDano ? "var(--bad)" : "var(--ink-soft)" }}><AlertTriangle size={13} /> Registrar avaria</span>
      </label>
      {item.temDano && (
        <div className="mt-2">
          <TextAreaSimples disabled={locked} className="px-4 py-2.5" rows={2} placeholder="Descreva a avaria encontrada..." style={{ borderColor: "var(--bad)" }} value={item.descricaoDano} onChange={(val) => onChange((it) => ({ ...it, descricaoDano: val }))} />
        </div>
      )}
      <div className="flex items-center gap-2 mt-3 flex-wrap">
        {(item.fotos || []).map((foto, idx) => (
          <PhotoThumb key={idx} foto={foto} onRemove={!locked ? () => removePhoto(idx) : null} />
        ))}
      </div>
      {!locked && (
        <div className="mt-2">
          <PhotoPicker onAdd={handleAddPhotos} small />
          {uploading && (
            <div className="mt-2">
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2 rounded-full bg-gray-200 overflow-hidden">
                  <div className="h-full bg-blue-500 transition-all duration-300" style={{ width: '100%' }} />
                </div>
                <span className="text-xs" style={{ color: "var(--ink-soft)" }}>Comprimindo...</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================
// COMPONENTE: MedidoresTab (COM BOTÃO REMOVER MARCA/MODELO)
// ============================================

function MedidorCard({ icon, title, data, locked, opcional, unidades, onChange }) {
  const ativo = data?.ativo;

  async function handleAddPhotos(files) {
    const photos = await filesToPhotos(files);
    onChange((d) => ({ ...d, fotos: [...(d.fotos || []), ...photos] }));
  }

  function removePhoto(idx) {
    onChange((d) => ({ ...d, fotos: (d.fotos || []).filter((_, i) => i !== idx) }));
  }

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="display font-semibold text-sm flex items-center gap-2">{icon} {title} {opcional && <span className="badge badge-neutral">Opcional</span>}</h3>
        {opcional && (
          <label className="flex items-center gap-2 text-xs cursor-pointer select-none" style={{ color: "var(--ink-soft)" }}>
            <input type="checkbox" disabled={locked} checked={ativo} onChange={(e) => onChange((d) => ({ ...d, ativo: e.target.checked }))} />
            Este imóvel possui
          </label>
        )}
      </div>
      {!ativo ? (
        <p className="text-sm" style={{ color: "var(--ink-soft)" }}>Não aplicável a este imóvel.</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div><label className="label block mb-1">Número / código</label><input disabled={locked} className="input w-full px-4 py-2 text-sm" placeholder="—" value={data.numero || ""} onChange={(e) => onChange((d) => ({ ...d, numero: e.target.value }))} /></div>
            <div><label className="label block mb-1">Leitura atual</label><input disabled={locked} className="input w-full px-4 py-2 text-sm" placeholder="—" value={data.leitura || ""} onChange={(e) => onChange((d) => ({ ...d, leitura: e.target.value }))} /></div>
            <div><label className="label block mb-1">Unidade</label><select disabled={locked} className="select w-full px-4 py-2 text-sm" value={data.unidade || ""} onChange={(e) => onChange((d) => ({ ...d, unidade: e.target.value }))}>{(unidades || ["m³", "kWh"]).map((u) => <option key={u} value={u}>{u}</option>)}<option value="">Outra / não informar</option></select></div>
            <div><label className="label block mb-1">Concessionária</label>
              <div className="flex items-center gap-2">
                <input disabled={locked} className="input flex-1 px-4 py-2 text-sm" placeholder="Ex: Sabesp, Enel, Comgás..." value={data.concessionaria || ""} onChange={(e) => onChange((d) => ({ ...d, concessionaria: e.target.value }))} />
                {!locked && data.concessionaria && (
                  <button onClick={() => onChange((d) => ({ ...d, concessionaria: "" }))} className="btn-ghost rounded-full p-2 shrink-0" title="Remover concessionária"><X size={14} /></button>
                )}
              </div>
            </div>
            <div className="col-span-2">
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <label className="label block mb-1">Marca / modelo</label>
                  <input disabled={locked} className="input w-full px-4 py-2 text-sm" placeholder="—" value={data.marca || ""} onChange={(e) => onChange((d) => ({ ...d, marca: e.target.value }))} />
                </div>
                {!locked && data.marca && (
                  <button onClick={() => onChange((d) => ({ ...d, marca: "" }))} className="btn-ghost rounded-full p-2 shrink-0 mt-5" title="Remover marca"><X size={14} /></button>
                )}
              </div>
            </div>
          </div>
          <TextAreaSimples disabled={locked} className="px-4 py-2.5 mb-3" rows={2} placeholder="Observação..." value={data.observacoes || ""} onChange={(val) => onChange((d) => ({ ...d, observacoes: val }))} />
          <div className="flex items-center gap-2 flex-wrap mb-2">
            {(data.fotos || []).map((foto, idx) => (
              <PhotoThumb key={idx} foto={foto} size={56} onRemove={!locked ? () => removePhoto(idx) : null} />
            ))}
          </div>
          {!locked && <PhotoPicker onAdd={handleAddPhotos} small />}
        </>
      )}
    </div>
  );
}

function MedidoresTab({ medidores, locked, onChange }) {
  return (
    <div className="grid gap-4">
      <MedidorCard icon={<Droplet size={15} style={{ color: "var(--accent)" }} />} title="Água" data={medidores.agua || {}} locked={locked} opcional={false} unidades={["m³"]} onChange={(fn) => onChange((m) => ({ ...m, agua: fn(m.agua || {}) }))} />
      <MedidorCard icon={<Zap size={15} style={{ color: "var(--accent)" }} />} title="Energia" data={medidores.energia || {}} locked={locked} opcional={false} unidades={["kWh"]} onChange={(fn) => onChange((m) => ({ ...m, energia: fn(m.energia || {}) }))} />
      <MedidorCard icon={<Flame size={15} style={{ color: "var(--accent)" }} />} title="Gás" data={medidores.gas || {}} locked={locked} opcional={true} unidades={["m³", "kg"]} onChange={(fn) => onChange((m) => ({ ...m, gas: fn(m.gas || {}) }))} />
    </div>
  );
}

// ============================================
// COMPONENTE: ChavesTab
// ============================================

function ChaveRow({ label, data, locked, onChange, onRemove }) {
  const fotos = data?.fotos || [];

  async function handleAddPhotos(files) {
    const photos = await filesToPhotos(files);
    onChange((d) => ({ ...d, fotos: [...(d.fotos || []), ...photos] }));
  }

  function removePhoto(idx) {
    onChange((d) => ({ ...d, fotos: (d.fotos || []).filter((_, i) => i !== idx) }));
  }

  return (
    <div className="card p-4 flex flex-wrap gap-3">
      <div className="flex items-center gap-2 flex-1 min-w-[140px]"><KeyRound size={15} style={{ color: "var(--accent)" }} /><span className="font-medium text-sm" style={{ color: "var(--ink-strong)" }}>{label}</span></div>
      <div style={{ width: 90 }}><label className="label block mb-1">Qtd.</label><input disabled={locked} className="input w-full px-3 py-2 text-sm" placeholder="0" value={data?.quantidade || ""} onChange={(e) => onChange((d) => ({ ...d, quantidade: e.target.value }))} /></div>
      <div className="flex-1 min-w-[180px]"><label className="label block mb-1">Observação</label><input disabled={locked} className="input w-full px-4 py-2 text-sm" placeholder="—" value={data?.observacoes || ""} onChange={(e) => onChange((d) => ({ ...d, observacoes: e.target.value }))} /></div>
      {onRemove && !locked && <button onClick={onRemove} className="btn-ghost rounded-full p-2 self-end"><Trash2 size={14} /></button>}
      <div className="w-full flex items-center gap-2 flex-wrap">
        {fotos.map((foto, idx) => (
          <PhotoThumb key={idx} foto={foto} size={50} onRemove={!locked ? () => removePhoto(idx) : null} />
        ))}
        {!locked && <PhotoPicker onAdd={handleAddPhotos} small />}
      </div>
    </div>
  );
}

function ChavesTab({ chaves, locked, onChange }) {
  function addOutra() {
    const nome = prompt("Nome da chave/item:");
    if (!nome || !nome.trim()) return;
    onChange((c) => ({ ...c, outras: [...(c.outras || []), { id: uid(), nome: nome.trim(), ...emptyChave() }] }));
  }

  function updateOutra(id, fn) {
    onChange((c) => ({ ...c, outras: (c.outras || []).map((o) => (o.id === id ? fn(o) : o)) }));
  }

  function removeOutra(id) {
    onChange((c) => ({ ...c, outras: (c.outras || []).filter((o) => o.id !== id) }));
  }

  return (
    <div className="grid gap-3">
      {CHAVE_TIPOS.map((t) => (
        <ChaveRow key={t.key} label={t.label} data={chaves[t.key] || {}} locked={locked} onChange={(fn) => onChange((c) => ({ ...c, [t.key]: fn(c[t.key] || {}) }))} />
      ))}
      {(chaves.outras || []).map((o) => (
        <ChaveRow key={o.id} label={o.nome} data={o} locked={locked} onChange={(fn) => updateOutra(o.id, fn)} onRemove={() => removeOutra(o.id)} />
      ))}
      {!locked && <button onClick={addOutra} className="btn-ghost rounded-full px-4 py-2.5 text-sm flex items-center gap-2 w-fit"><Plus size={14} /> Outras chaves</button>}
    </div>
  );
}
// ============================================
// COMPONENTE: ComparacaoTab
// ============================================

function ComparacaoTab({ inspection, allInspections }) {
  const candidatas = allInspections.filter((i) => i.id !== inspection.id);
  const mesmoEndereco = candidatas.filter((i) => i.imovel?.endereco && i.imovel.endereco === inspection.imovel?.endereco && i.imovel?.numero === inspection.imovel?.numero);
  const lista = mesmoEndereco.length > 0 ? mesmoEndereco : candidatas;
  const [compareId, setCompareId] = useState("");
  const outra = lista.find((i) => i.id === compareId) || null;

  function renderResumoVistoria(vistoria, titulo, cor) {
    const totalItens = (vistoria.ambientes || []).reduce((a, amb) => a + (amb.itens || []).length, 0);
    const avarias = (vistoria.ambientes || []).reduce((a, amb) => a + (amb.itens || []).filter((it) => it.temDano).length, 0);
    const statusCor = vistoria.status === "Finalizada" ? "var(--good)" : "var(--warn)";
    return (
      <div className="flex-1 min-w-[300px] p-4 rounded-xl" style={{ background: "var(--card-alt)", border: `2px solid ${cor}`, maxHeight: "600px", overflowY: "auto" }}>
        <h4 className="font-bold text-base mb-3" style={{ color: cor }}>{titulo}</h4>
        <div className="space-y-1 text-xs" style={{ color: "var(--ink-soft)" }}>
          <p><span className="font-medium" style={{ color: "var(--ink-strong)" }}>Data:</span> {fmtDate(vistoria.dataVistoria)}</p>
          <p><span className="font-medium" style={{ color: "var(--ink-strong)" }}>Tipo:</span> {vistoria.tipo}</p>
          <p><span className="font-medium" style={{ color: "var(--ink-strong)" }}>Vistoriador:</span> {vistoria.vistoriador || "—"}</p>
          <p><span className="font-medium" style={{ color: "var(--ink-strong)" }}>Endereço:</span> {enderecoCompleto(vistoria.imovel) || "—"}</p>
          <p><span className="font-medium" style={{ color: "var(--ink-strong)" }}>Status:</span> <span style={{ color: statusCor }}>{vistoria.status}</span></p>
          <p><span className="font-medium" style={{ color: "var(--ink-strong)" }}>Ambientes:</span> {(vistoria.ambientes || []).length}</p>
          <p><span className="font-medium" style={{ color: "var(--ink-strong)" }}>Total de itens:</span> {totalItens}</p>
          <p><span className="font-medium" style={{ color: "var(--ink-strong)" }}>Avarias:</span> <span style={{ color: avarias > 0 ? "var(--bad)" : "var(--good)" }}>{avarias}</span></p>
        </div>
        <div className="mt-3">
          <p className="font-medium text-xs mb-2" style={{ color: "var(--ink-strong)" }}>📋 Ambientes:</p>
          {(vistoria.ambientes || []).map((amb) => (
            <div key={amb.id} className="ml-2 mt-2 p-2 rounded" style={{ background: "var(--card)", border: "1px solid var(--line)" }}>
              <p className="text-xs font-medium" style={{ color: "var(--ink-strong)" }}>• {amb.nome} <span style={{ color: "var(--ink-soft)" }}>{(amb.itens || []).length} itens</span></p>
              <div className="ml-4 mt-1">
                {(amb.itens || []).map((item) => (
                  <div key={item.id} className="text-xs flex items-center gap-1 py-0.5" style={{ color: "var(--ink-soft)" }}>
                    <span>- {item.nome}</span>
                    {item.temDano && <span className="text-[10px]" style={{ color: "var(--bad)" }}>⚠️</span>}
                    {!item.semTeste && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full" style={{
                        background: item.estado === "Bom" ? "var(--good-bg)" : item.estado === "Regular" ? "var(--warn-bg)" : "var(--bad-bg)",
                        color: item.estado === "Bom" ? "var(--good)" : item.estado === "Regular" ? "var(--warn)" : "var(--bad)"
                      }}>{item.estado}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (candidatas.length === 0) {
    return <div className="card p-8 text-center"><GitCompare size={28} className="mx-auto mb-2" style={{ color: "var(--ink-soft)" }} /><p className="text-sm" style={{ color: "var(--ink-soft)" }}>Você ainda não tem outra vistoria para comparar com esta.</p></div>;
  }

  return (
    <div>
      <div className="card p-4 mb-4">
        <label className="label block mb-1.5">Comparar com</label>
        <select className="select w-full px-4 py-2.5 text-sm" value={compareId} onChange={(e) => setCompareId(e.target.value)}>
          <option value="">Selecione uma vistoria...</option>
          {lista.map((i) => (
            <option key={i.id} value={i.id}>{i.tipo} · {fmtDate(i.dataVistoria)} · {enderecoCompleto(i.imovel) || "sem endereço"}</option>
          ))}
        </select>
        {mesmoEndereco.length === 0 && <p className="text-xs mt-2" style={{ color: "var(--ink-soft)" }}>Nenhuma outra vistoria encontrada com o mesmo endereço — mostrando todas as vistorias.</p>}
      </div>
      {outra && (
        <div className="flex flex-wrap gap-4">
          {renderResumoVistoria(outra, "🔹 Vistoria Anterior", "#4A90D9")}
          {renderResumoVistoria(inspection, "🔸 Vistoria Atual", "#A23A4C")}
        </div>
      )}
    </div>
  );
}

// ============================================
// COMPONENTE: SignaturePad
// ============================================

function SignaturePad({ label, value, onSave, locked }) {
  const canvasRef = useRef(null);
  const isDrawing = useRef(false);
  const hasDrawn = useRef(false);
  const [signatureValue, setSignatureValue] = useState(value);

  useEffect(() => {
    setSignatureValue(value);
    if (value) {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        const img = new Image();
        img.onload = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        };
        img.src = value;
      }
    } else {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
  }, [value]);

  function getPos(e) {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const point = e.touches ? e.touches[0] : e;
    return { x: (point.clientX - rect.left) * (canvas.width / rect.width), y: (point.clientY - rect.top) * (canvas.height / rect.height) };
  }

  function startDrawing(e) {
    if (locked) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const pos = getPos(e);
    isDrawing.current = true;
    hasDrawn.current = true;
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  }

  function draw(e) {
    if (!isDrawing.current || locked) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const pos = getPos(e);
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#1a1a1a";
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  }

  function stopDrawing(e) {
    if (!isDrawing.current) return;
    isDrawing.current = false;
    if (hasDrawn.current) {
      const canvas = canvasRef.current;
      const dataUrl = canvas.toDataURL("image/png");
      setSignatureValue(dataUrl);
      onSave(dataUrl);
    }
  }

  function clearSignature() {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    hasDrawn.current = false;
    setSignatureValue(null);
    onSave(null);
  }

  return (
    <div className="flex-1 min-w-[220px]">
      <p className="label mb-1.5 flex items-center gap-1.5"><PenLine size={12} /> {label}</p>
      <div style={{ border: "1px solid var(--line)", borderRadius: 8, background: "#fff", position: "relative" }}>
        <canvas ref={canvasRef} width={400} height={140} style={{ width: "100%", height: 90, borderRadius: 8, touchAction: "none", cursor: locked ? "default" : "crosshair", background: "#fff" }} onMouseDown={startDrawing} onMouseMove={draw} onMouseUp={stopDrawing} onMouseLeave={stopDrawing} onTouchStart={startDrawing} onTouchMove={draw} onTouchEnd={stopDrawing} />
        {!locked && <button onClick={clearSignature} className="btn-ghost rounded-md px-2 py-1 text-xs absolute top-1 right-1 no-print flex items-center gap-1" style={{ background: "rgba(255,255,255,0.9)" }}><RotateCcw size={11} /> Limpar</button>}
      </div>
      <p className="text-xs mt-1 no-print" style={{ color: "var(--ink-soft)" }}>{locked ? "Sem assinatura" : "Assine com o dedo ou mouse"}</p>
      <div className="mt-3">
        <div style={{ height: 34 }} />
        <p className="text-[10px] text-center" style={{ color: "var(--ink-soft)", borderTop: "1px solid var(--line)", paddingTop: 3 }}>Assinatura</p>
      </div>
    </div>
  );
}

// ============================================
// COMPONENTE: QrCodeModal
// ============================================

function fichaText(inspection) {
  return [
    "Ficha rápida do imóvel — VistorIA",
    `Endereço: ${enderecoCompleto(inspection.imovel) || "—"}`,
    `Tipo: ${inspection.imovel.tipoImovel} (${inspection.mobiliario})`,
    inspection.imovel.metragem ? `Metragem: ${inspection.imovel.metragem}` : null,
    `Proprietário: ${inspection.imovel.proprietario || "—"}`,
    `Inquilino: ${inspection.imovel.inquilino || "—"}`,
    `Última vistoria: ${fmtDate(inspection.dataVistoria)} (${inspection.tipo})`,
    `Status: ${inspection.status}`,
  ].filter(Boolean).join("\n");
}

function qrCodeUrl(text, size = 220) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(text)}`;
}

function QrCodeModal({ inspection, onClose }) {
  const text = fichaText(inspection);
  return (
    <div className="no-print" onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(10,11,16,0.85)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div className="card p-5" style={{ maxWidth: 320, width: "100%" }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="display text-sm font-bold flex items-center gap-1.5"><QrCode size={16} /> QR do imóvel</h3>
          <button onClick={onClose} className="btn-ghost rounded-full p-1.5"><X size={14} /></button>
        </div>
        <div className="flex justify-center mb-3">
          <img src={qrCodeUrl(text)} alt="QR code do imóvel" style={{ width: 200, height: 200, borderRadius: 8, background: "#fff", padding: 8 }} />
        </div>
        <p className="text-xs mb-3" style={{ color: "var(--ink-soft)", whiteSpace: "pre-line" }}>{text}</p>
        <p className="text-[10px]" style={{ color: "var(--ink-faint)" }}>Ao escanear, aparece a ficha resumida deste imóvel como texto. Cole esse QR no imóvel ou salve a imagem para consulta rápida.</p>
      </div>
    </div>
  );
}

// ============================================
// COMPONENTE: ReportView
// ============================================

function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function mediaHtml(foto) {
  if (!foto) return "";
  const cap = foto.date ? `<p style="font-size:9px;color:#8a6a70;margin:2px 0 0;font-family:monospace">${escapeHtml(fmtDateTime(foto.date))}</p>` : "";
  if (foto.type === "video") {
    return `<div style="text-align:center"><video src="${foto.src}" controls style="width:110px;height:80px;object-fit:cover;border:1px solid #ddd;border-radius:6px;background:#000"></video>${cap}</div>`;
  }
  const marcas = foto.marcas || [];
  const marcasHtml = marcas.map((p, i) => `<div style="position:absolute;left:${p.x}%;top:${p.y}%;transform:translate(-50%,-50%);width:14px;height:14px;border-radius:50%;border:2px solid #E23B3B;background:rgba(226,59,59,0.3);color:#fff;font-size:8px;font-weight:700;display:flex;align-items:center;justify-content:center">${i + 1}</div>`).join("");
  return `<div style="text-align:center"><div style="position:relative;display:inline-block;width:80px;height:80px"><img src="${foto.src}" style="width:80px;height:80px;object-fit:cover;border:1px solid #ddd;border-radius:6px" />${marcasHtml}</div>${cap}</div>`;
}

function buildReportHTML(inspection, logo) {
  const totalItens = (inspection.ambientes || []).reduce((a, amb) => a + (amb.itens || []).length, 0);
  const avarias = (inspection.ambientes || []).reduce((a, amb) => a + (amb.itens || []).filter((it) => it.temDano).length, 0);

  const medidoresList = [
    { label: "Água", d: inspection.medidores?.agua || {} },
    { label: "Energia", d: inspection.medidores?.energia || {} },
    { label: "Gás", d: inspection.medidores?.gas || {} },
  ].filter((m) => m.d.ativo);

  const chavesList = [
    ...CHAVE_TIPOS.map((t) => ({ label: t.label, ...(inspection.chaves || {})[t.key] || {} })),
    ...(inspection.chaves?.outras || []).map((o) => ({ label: o.nome, ...o })),
  ].filter((c) => c.quantidade || c.observacoes || (c.fotos || []).length);

  function getEstadoCor(estado) {
    const cores = { "Novo": "#6B7280", "Bom": "#3FA76B", "Regular": "#D4A13A", "Ruim": "#D3564A", "Péssimo": "#8E2E3D" };
    return cores[estado] || "#6B7280";
  }

  function getEstadoBg(estado) {
    const cores = { "Novo": "#f0f0f0", "Bom": "#e8f5e9", "Regular": "#fff8e1", "Ruim": "#fce4ec", "Péssimo": "#fbe9e7" };
    return cores[estado] || "#f0f0f0";
  }

  const ambientesHtml = (inspection.ambientes || []).map((amb, ambIdx) => {
    const itensHtml = (amb.itens || []).map((item) => {
      const config = getItemConfig(item.nome);
      const camposPreenchidos = Object.entries(item.campos || {}).filter(([_, val]) => val);
      let camposLine = "";
      if (camposPreenchidos.length > 0) {
        camposLine = `<p style="font-size:11px;color:#93636d;margin:2px 0">`;
        camposLine += camposPreenchidos.map(([key, val]) => {
          const label = config.campos.find(f => f.key === key)?.label || key;
          return `${label}: ${escapeHtml(val)}`;
        }).join(" · ");
        camposLine += `</p>`;
      }
      const quantidadeLine = item.quantidade && config.temQuantidade ? `<p style="font-size:11px;color:#93636d;margin:2px 0">Quantidade: ${escapeHtml(item.quantidade)}</p>` : "";
      const estadoLabel = item.semTeste ? "Sem teste" : item.estado;
      const estadoCor = item.semTeste ? "#6B7280" : getEstadoCor(item.estado);
      const estadoBg = item.semTeste ? "#f0f0f0" : getEstadoBg(item.estado);
      const obsLine = item.observacoes ? `<p style="font-size:12px;color:#5c222e;margin:2px 0">${escapeHtml(item.observacoes)}</p>` : "";
      const danoLine = item.temDano && item.descricaoDano ? `<p style="font-size:12px;color:#b23e2a;margin:2px 0">Avaria: ${escapeHtml(item.descricaoDano)}</p>` : "";
      const fotosHtml = (item.fotos || []).length ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">${item.fotos.map(mediaHtml).join("")}</div>` : "";
      return `
        <div style="margin-bottom:10px">
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
            <strong style="font-size:13px">${escapeHtml(item.nome)}</strong>
            <span style="font-size:10px;font-weight:700;text-transform:uppercase;padding:2px 8px;border-radius:999px;background:${estadoBg};color:${estadoCor}">${escapeHtml(estadoLabel)}</span>
            ${item.temDano ? `<span style="font-size:10px;font-weight:700;text-transform:uppercase;padding:2px 8px;border-radius:999px;background:#f3dcd5;color:#b23e2a">Avaria</span>` : ""}
          </div>
          ${camposLine}${quantidadeLine}${obsLine}${danoLine}${fotosHtml}
        </div>`;
    }).join("");
    return `
      <div style="margin-bottom:20px;break-inside:avoid">
        <h2 style="font-size:15px;border-bottom:1px dashed #ddd;padding-bottom:6px;margin-bottom:10px"><span style="display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:999px;background:#A23A4C;color:#fff;font-size:10px;font-family:monospace;margin-right:6px">${String(ambIdx + 1).padStart(2, "0")}</span>${escapeHtml(amb.nome)}</h2>
        ${itensHtml}
      </div>`;
  }).join("");

  const medidoresHtml = medidoresList.length ? `
    <div style="margin-bottom:20px;break-inside:avoid">
      <h2 style="font-size:15px;border-bottom:1px dashed #ddd;padding-bottom:6px;margin-bottom:10px">Medidores</h2>
      ${medidoresList.map((m) => `
        <p style="font-size:13px;margin:4px 0"><strong>${m.label}</strong>
          <span style="color:#93636d">${[
            m.d.numero && `nº ${m.d.numero}`,
            m.d.leitura && `leitura ${m.d.leitura}${m.d.unidade ? " " + m.d.unidade : ""}`,
            m.d.concessionaria && `concessionária ${m.d.concessionaria}`,
            m.d.marca,
            m.d.observacoes,
          ].filter(Boolean).map(escapeHtml).join(" · ")}</span>
        </p>
        ${(m.d.fotos || []).length ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px">${m.d.fotos.map(mediaHtml).join("")}</div>` : ""}
      `).join("")}
    </div>` : "";

  const chavesHtml = chavesList.length ? `
    <div style="margin-bottom:20px;break-inside:avoid">
      <h2 style="font-size:15px;border-bottom:1px dashed #ddd;padding-bottom:6px;margin-bottom:10px">Chaves</h2>
      ${chavesList.map((c) => `
        <p style="font-size:13px;margin:4px 0"><strong>${escapeHtml(c.label)}</strong>
          <span style="color:#93636d">${[c.quantidade && `qtd. ${c.quantidade}`, c.observacoes].filter(Boolean).map(escapeHtml).join(" · ")}</span>
        </p>
        ${(c.fotos || []).length ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px">${c.fotos.map(mediaHtml).join("")}</div>` : ""}
      `).join("")}
    </div>` : "";

  const capaHtml = inspection.capaFoto ? `
    <div style="margin-bottom:20px">
      <img src="${inspection.capaFoto.src}" style="width:100%;max-height:260px;object-fit:cover;border:1px solid #ddd;border-radius:8px" />
    </div>` : "";

  const parecerHtml = inspection.parecerTecnico ? `
    <div style="margin-bottom:20px;break-inside:avoid">
      <h2 style="font-size:15px;border-bottom:1px dashed #ddd;padding-bottom:6px;margin-bottom:10px">Parecer Técnico</h2>
      <p style="font-size:13px;color:#2a1c20;line-height:1.6">${escapeHtml(inspection.parecerTecnico)}</p>
    </div>` : "";

  const anexosHtml = (inspection.anexosParecer || []).length > 0 ? `
    <div style="margin-bottom:20px;break-inside:avoid">
      <h2 style="font-size:15px;border-bottom:1px dashed #ddd;padding-bottom:6px;margin-bottom:10px">📎 Anexos do Parecer</h2>
      ${(inspection.anexosParecer || []).map((anexo) => `
        <div style="margin-bottom:8px;padding:8px;border:1px solid #eee;border-radius:6px;">
          <a href="${anexo.url}" target="_blank" style="color:#A23A4C;text-decoration:none;font-weight:500;">
            📄 ${escapeHtml(anexo.name)}
          </a>
          <span style="font-size:11px;color:#93636d;margin-left:8px;">(${(anexo.size / 1024).toFixed(1)} KB)</span>
          ${anexo.uploadedAt ? `<span style="font-size:10px;color:#93636d;margin-left:8px;">${fmtDateTime(anexo.uploadedAt)}</span>` : ''}
        </div>
      `).join('')}
    </div>
  ` : "";

  const sigHtml = (label, src) => `
    <div style="flex:1;min-width:200px">
      <p style="font-size:10px;font-weight:700;text-transform:uppercase;color:#93636d;margin:0 0 4px">${label}</p>
      ${src ? `<img src="${src}" style="width:100%;height:80px;object-fit:contain;border:1px solid #ddd;border-radius:8px;background:#fff" />` : `<div style="width:100%;height:80px;border:1.5px dashed #ddd;border-radius:8px"></div>`}
      <div style="border-top:1px solid #ddd;margin-top:34px;padding-top:3px;font-size:10px;text-align:center;color:#93636d">Assinatura</div>
    </div>`;

  const logoHtml = logo ? `<img src="${logo}" style="height:52px;max-width:140px;object-fit:contain" />` : "";

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<title>Laudo de Vistoria — ${escapeHtml(enderecoCompleto(inspection.imovel) || "VistorIA")}</title>
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>
  * { box-sizing: border-box; }
  body { font-family: -apple-system, Segoe UI, Roboto, Arial, sans-serif; color: #2a1c20; margin: 0; padding: 24px; background: #fff; }
  .toolbar { position: sticky; top: 0; background: #fff; padding: 10px 0 16px; display: flex; justify-content: flex-end; gap: 8px; }
  .toolbar button { background: #A23A4C; color: #fff; border: none; border-radius: 999px; padding: 10px 18px; font-size: 14px; cursor: pointer; }
  .wrap { max-width: 780px; margin: 0 auto; }
  @media print { .toolbar { display: none; } }
</style>
</head>
<body>
  <div class="toolbar"><button onclick="window.print()">Imprimir / salvar como PDF</button></div>
  <div class="wrap">
    <div style="display:flex;align-items:flex-start;gap:16px;justify-content:space-between;border-bottom:1px solid #eee;padding-bottom:16px;margin-bottom:20px">
      <div style="display:flex;align-items:flex-start;gap:14px">
        ${logoHtml}
        <div>
          <h1 style="font-size:22px;margin:0">VistorIA — Laudo de Vistoria</h1>
          <p style="font-size:12px;color:#93636d;margin:4px 0 0;font-weight:600">PEREIRA Gestão Imobiliária</p>
          <p style="font-size:12px;color:#93636d;margin:2px 0 0">Vistoria de ${escapeHtml(inspection.tipo?.toLowerCase() || "vistoria")}</p>
        </div>
      </div>
      ${inspection.status === "Finalizada" ? `<div style="border:2.5px solid #3fa76b;color:#3fa76b;border-radius:999px;padding:8px 16px;font-weight:700;font-size:12px;transform:rotate(-8deg)">FINALIZADA<br/>${escapeHtml(fmtDate(inspection.dataVistoria))}</div>` : ""}
    </div>

    ${capaHtml}

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;font-size:13px;margin-bottom:20px">
      <div><p style="font-size:11px;font-weight:700;text-transform:uppercase;color:#93636d;margin:0 0 2px">Data</p>${escapeHtml(fmtDate(inspection.dataVistoria))}</div>
      <div><p style="font-size:11px;font-weight:700;text-transform:uppercase;color:#93636d;margin:0 0 2px">Vistoriador</p>${escapeHtml(inspection.vistoriador || "—")}</div>
      <div style="grid-column:1 / -1"><p style="font-size:11px;font-weight:700;text-transform:uppercase;color:#93636d;margin:0 0 2px">Endereço</p>${escapeHtml(enderecoCompleto(inspection.imovel) || "—")}</div>
      ${inspection.imovel?.cep ? `<div><p style="font-size:11px;font-weight:700;text-transform:uppercase;color:#93636d;margin:0 0 2px">CEP</p>${escapeHtml(inspection.imovel.cep)}</div>` : ""}
      <div><p style="font-size:11px;font-weight:700;text-transform:uppercase;color:#93636d;margin:0 0 2px">Tipo de imóvel</p>${escapeHtml(inspection.imovel?.tipoImovel || "—")}</div>
      <div><p style="font-size:11px;font-weight:700;text-transform:uppercase;color:#93636d;margin:0 0 2px">Situação (mobiliário)</p>${escapeHtml(inspection.mobiliario || "—")}</div>
      ${inspection.imovel?.metragem ? `<div><p style="font-size:11px;font-weight:700;text-transform:uppercase;color:#93636d;margin:0 0 2px">Metragem</p>${escapeHtml(inspection.imovel.metragem)}</div>` : ""}
      <div><p style="font-size:11px;font-weight:700;text-transform:uppercase;color:#93636d;margin:0 0 2px">Proprietário</p>${escapeHtml(inspection.imovel?.proprietario || "—")}</div>
      <div><p style="font-size:11px;font-weight:700;text-transform:uppercase;color:#93636d;margin:0 0 2px">Inquilino</p>${escapeHtml(inspection.imovel?.inquilino || "—")}</div>
      <div style="grid-column:1 / -1"><p style="font-size:11px;font-weight:700;text-transform:uppercase;color:#93636d;margin:0 0 2px">Resumo</p>${(inspection.ambientes || []).length} ambientes, ${totalItens} itens, ${avarias} avarias</div>
    </div>

    ${ambientesHtml}
    ${medidoresHtml}
    ${chavesHtml}
    ${parecerHtml}
    ${anexosHtml}

    <div style="display:flex;gap:20px;flex-wrap:wrap;border-top:1px dashed #ddd;padding-top:20px;margin-top:20px">
      ${sigHtml("Assinatura do vistoriador", inspection.signatures?.vistoriador)}
      ${sigHtml("Assinatura do locador", inspection.signatures?.locador)}
      ${sigHtml("Assinatura do locatário", inspection.signatures?.locatario)}
    </div>
  </div>
</body>
</html>`;
}

function ReportView({ inspection, onUpdate, onClose }) {
  const [printHint, setPrintHint] = useState(false);
  const [logo, setLogo] = useState(null);
  const [logoLoaded, setLogoLoaded] = useState(false);
  const logoFileRef = useRef(null);

  const totalItens = (inspection.ambientes || []).reduce((a, amb) => a + (amb.itens || []).length, 0);
  const avarias = (inspection.ambientes || []).reduce((a, amb) => a + (amb.itens || []).filter((it) => it.temDano).length, 0);

  const medidoresList = [
    { label: "Água", d: inspection.medidores?.agua || {} },
    { label: "Energia", d: inspection.medidores?.energia || {} },
    { label: "Gás", d: inspection.medidores?.gas || {} },
  ].filter((m) => m.d.ativo);

  const chavesList = [
    ...CHAVE_TIPOS.map((t) => ({ label: t.label, ...(inspection.chaves || {})[t.key] || {} })),
    ...(inspection.chaves?.outras || []).map((o) => ({ label: o.nome, ...o })),
  ].filter((c) => c.quantidade || c.observacoes);

  useEffect(() => {
    (async () => {
      try { const r = localStorage.getItem("app-logo"); if (r) setLogo(r); } catch {} finally { setLogoLoaded(true); }
    })();
  }, []);

  async function handleLogoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await fileToDataURL(file);
    setLogo(dataUrl);
    try { localStorage.setItem("app-logo", dataUrl); } catch {}
    e.target.value = "";
  }

  async function handleRemoveLogo() {
    setLogo(null);
    try { localStorage.removeItem("app-logo"); } catch {}
  }

  function handlePrint() {
    const html = buildReportHTML(inspection, logo);
    try {
      const blob = new Blob([html], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      const win = window.open(url, "_blank");
      if (!win) { setPrintHint(true); } else { win.focus(); }
    } catch { setPrintHint(true); }
  }

  return (
    <div className="min-h-full">
      <div className="topbar px-6 py-4 flex items-center justify-between no-print flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <button onClick={onClose} className="btn-ghost rounded-full p-2"><ArrowLeft size={18} /></button>
          <h1 className="display text-base font-bold">Laudo de vistoria</h1>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handlePrint} className="btn-primary rounded-full px-4 py-2 text-sm flex items-center gap-2"><Printer size={15} /> Imprimir / salvar PDF</button>
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-4 pt-3 no-print">
        <div className="rounded-xl px-4 py-3 text-xs flex items-start gap-2" style={{ background: "var(--card-alt)", border: "1px solid var(--line)", color: "var(--ink-soft)" }}>
          <Info size={14} className="shrink-0 mt-0.5" />
          <span>O botão abre o laudo pronto em uma nova aba, já formatado para leitura e impressão — use o botão "Imprimir / salvar como PDF" dentro dessa aba. {printHint && (<>Se a aba não abriu, seu navegador pode ter bloqueado o pop-up: permita pop-ups para este site e toque no botão novamente.</>)}</span>
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-6 py-8 print-area">
        <div className="card p-8">
          <div className="flex items-start justify-between mb-6 pb-4 divider">
            <div className="flex items-start gap-4">
              {logoLoaded && (
                logo ? (
                  <div className="relative group">
                    <img src={logo} alt="Logo" style={{ height: 52, maxWidth: 140, objectFit: "contain" }} />
                    <button onClick={handleRemoveLogo} className="no-print absolute -top-2 -right-2 rounded-full bg-black/60 text-white flex items-center justify-center" style={{ width: 16, height: 16 }} title="Remover logo"><X size={10} /></button>
                  </div>
                ) : (
                  <button onClick={() => logoFileRef.current?.click()} className="btn-ghost rounded-xl px-3 py-2 text-xs flex flex-col items-center justify-center gap-1 no-print" style={{ width: 90, height: 52 }}><Camera size={14} /> Add. logo</button>
                )
              )}
              <input ref={logoFileRef} type="file" accept="image/*" className="hidden no-print" onChange={handleLogoUpload} />
              <div>
                <h1 className="display text-2xl font-bold">Vistor<span style={{ color: "var(--accent)" }}>IA</span> — Laudo de Vistoria</h1>
                <p className="text-sm mono mt-1" style={{ color: "var(--ink-soft)" }}>Vistoria de {inspection.tipo?.toLowerCase() || "vistoria"}</p>
              </div>
            </div>
            {inspection.status === "Finalizada" && <div className="stamp px-4 py-2 text-xs">FINALIZADA<br />{fmtDate(inspection.dataVistoria)}</div>}
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
            <div><span className="label block mb-0.5">Data</span>{fmtDate(inspection.dataVistoria)}</div>
            <div><span className="label block mb-0.5">Vistoriador</span>{inspection.vistoriador || "—"}</div>
            <div className="col-span-2"><span className="label block mb-0.5">Endereço</span>{enderecoCompleto(inspection.imovel) || "—"}</div>
            {inspection.imovel?.cep && <div><span className="label block mb-0.5">CEP</span>{inspection.imovel.cep}</div>}
            <div><span className="label block mb-0.5">Tipo de imóvel</span>{inspection.imovel?.tipoImovel || "—"}</div>
            <div><span className="label block mb-0.5">Situação (mobiliário)</span>{inspection.mobiliario || "—"}</div>
            {inspection.imovel?.metragem && <div><span className="label block mb-0.5">Metragem</span>{inspection.imovel.metragem}</div>}
            <div><span className="label block mb-0.5">Proprietário</span>{inspection.imovel?.proprietario || "—"}</div>
            <div><span className="label block mb-0.5">Inquilino</span>{inspection.imovel?.inquilino || "—"}</div>
            <div className="col-span-2"><span className="label block mb-0.5">Resumo</span>{(inspection.ambientes || []).length} ambientes, {totalItens} itens, {avarias} avarias</div>
          </div>

          {(inspection.ambientes || []).map((amb, ambIdx) => {
            return (
              <div key={amb.id} className="mb-6 print-ambiente">
                <h2 className="display text-base font-bold mb-2 pb-1 divider flex items-center gap-2">
                  <span className="mono font-bold flex items-center justify-center rounded-full" style={{ width: 20, height: 20, fontSize: 10, background: "var(--accent)", color: "#F3E4E7" }}>{String(ambIdx + 1).padStart(2, "0")}</span>
                  {amb.nome}
                </h2>
                <div className="grid gap-3">
                  {(amb.itens || []).map((item) => {
                    const itemConfig = getItemConfig(item.nome);
                    const camposPreenchidos = Object.entries(item.campos || {}).filter(([_, val]) => val);
                    return (
                      <div key={item.id} className="text-sm">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium">{item.nome}</span>
                          {item.semTeste ? <span className="badge badge-neutral">Sem teste</span> : <span className={`badge ${item.estado === "Bom" || item.estado === "Novo" ? "badge-good" : item.estado === "Regular" ? "badge-warn" : item.estado === "Péssimo" ? "badge-worse" : "badge-bad"}`}>{item.estado}</span>}
                          {item.temDano && <span className="badge badge-bad flex items-center gap-1"><AlertTriangle size={10} /> Avaria</span>}
                        </div>
                        {camposPreenchidos.length > 0 && (
                          <p className="mt-1 text-xs" style={{ color: "var(--ink-soft)" }}>
                            {camposPreenchidos.map(([key, val]) => {
                              const label = itemConfig.campos.find(f => f.key === key)?.label || key;
                              return `${label}: ${val}`;
                            }).join(" · ")}
                          </p>
                        )}
                        {item.quantidade && itemConfig.temQuantidade && <p className="mt-1 text-xs" style={{ color: "var(--ink-soft)" }}>Quantidade: {item.quantidade}</p>}
                        {item.observacoes && <p className="mt-1" style={{ color: "var(--ink-soft)" }}>{item.observacoes}</p>}
                        {item.temDano && item.descricaoDano && <p className="mt-1" style={{ color: "var(--bad)" }}>Avaria: {item.descricaoDano}</p>}
                        {(item.fotos || []).length > 0 && (
                          <div className="flex gap-2 mt-2 flex-wrap">
                            {(item.fotos || []).map((foto, i) => (
                              <div key={i} className="text-center">
                                <div className="relative inline-block" style={{ width: 70, height: 70 }}>
                                  <img src={foto.src} alt="" className="rounded-md object-cover" style={{ width: 70, height: 70, border: "1px solid var(--line)" }} />
                                  {(foto.marcas || []).map((p, mi) => (
                                    <div key={mi} style={{ position: "absolute", left: `${p.x}%`, top: `${p.y}%`, transform: "translate(-50%,-50%)", width: 13, height: 13, borderRadius: "50%", border: "2px solid #E23B3B", background: "rgba(226,59,59,0.3)", color: "#fff", fontSize: 8, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>{mi + 1}</div>
                                  ))}
                                </div>
                                {foto.date && <p className="text-[9px] mono mt-0.5" style={{ color: "var(--ink-soft)" }}>{fmtDateTime(foto.date)}</p>}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {medidoresList.length > 0 && (
            <div className="mb-6 print-block">
              <h2 className="display text-base font-bold mb-2 pb-1 divider">Medidores</h2>
              <div className="grid gap-2 text-sm">
                {medidoresList.map((m) => (
                  <div key={m.label}>
                    <span className="font-medium">{m.label}</span>
                    <span style={{ color: "var(--ink-soft)" }}>
                      {" — "}{m.d.numero ? `nº ${m.d.numero}` : ""}{m.d.leitura ? ` · leitura ${m.d.leitura}${m.d.unidade ? " " + m.d.unidade : ""}` : ""}{m.d.marca ? ` · ${m.d.marca}` : ""}{m.d.observacoes ? ` · ${m.d.observacoes}` : ""}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {chavesList.length > 0 && (
            <div className="mb-6 print-block">
              <h2 className="display text-base font-bold mb-2 pb-1 divider">Chaves</h2>
              <div className="grid gap-1 text-sm">
                {chavesList.map((c, i) => (
                  <div key={i}>
                    <span className="font-medium">{c.label}</span>
                    <span style={{ color: "var(--ink-soft)" }}>{c.quantidade ? ` — qtd. ${c.quantidade}` : ""}{c.observacoes ? ` · ${c.observacoes}` : ""}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {inspection.anexosParecer && inspection.anexosParecer.length > 0 && (
            <div className="mb-6 print-block">
              <h2 className="display text-base font-bold mb-2 pb-1 divider">📎 Anexos do Parecer</h2>
              {(inspection.anexosParecer || []).map((anexo, index) => (
                <div key={index} className="flex items-center gap-2 p-2 rounded" style={{ background: 'var(--card-alt)', border: '1px solid var(--line)' }}>
                  <FileText size={16} style={{ color: 'var(--accent)' }} />
                  <span className="text-sm" style={{ color: 'var(--ink-strong)' }}>{anexo.name}</span>
                  <span className="text-xs" style={{ color: 'var(--ink-soft)' }}>{(anexo.size / 1024).toFixed(1)} KB</span>
                  <a href={anexo.url} target="_blank" rel="noopener noreferrer" className="text-xs" style={{ color: 'var(--accent)' }}>🔗 Abrir</a>
                </div>
              ))}
            </div>
          )}

          {inspection.parecerTecnico && (
            <div className="mb-6 print-block">
              <h2 className="display text-base font-bold mb-2 pb-1 divider">Parecer Técnico</h2>
              <p className="text-sm" style={{ color: "var(--ink)" }}>{inspection.parecerTecnico}</p>
            </div>
          )}

          <div className="divider pt-6 mt-8 flex gap-6 flex-wrap">
            <SignaturePad label="Assinatura do vistoriador" value={inspection.signatures?.vistoriador} locked={inspection.status === "Finalizada"} onSave={(dataUrl) => onUpdate((insp) => ({ ...insp, signatures: { ...insp.signatures, vistoriador: dataUrl } }))} />
            <SignaturePad label="Assinatura do locador" value={inspection.signatures?.locador} locked={inspection.status === "Finalizada"} onSave={(dataUrl) => onUpdate((insp) => ({ ...insp, signatures: { ...insp.signatures, locador: dataUrl } }))} />
            <SignaturePad label="Assinatura do locatário" value={inspection.signatures?.locatario} locked={inspection.status === "Finalizada"} onSave={(dataUrl) => onUpdate((insp) => ({ ...insp, signatures: { ...insp.signatures, locatario: dataUrl } }))} />
          </div>
        </div>
      </div>
    </div>
  );
}