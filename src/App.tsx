import { forceCenter, forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY, SimulationNodeDatum } from 'd3-force';
import { ChangeEvent, FormEvent, KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Check,
  Download,
  HeartHandshake,
  Home,
  MessageCircleHeart,
  Moon,
  Network,
  Pencil,
  Plus,
  Search,
  Save,
  ShieldCheck,
  Sparkles,
  Table2,
  Tags,
  Trash2,
  Upload,
  UserRound,
  UsersRound,
  X,
} from 'lucide-react';

type DateEntry = {
  id: number;
  date: string;
  title: string;
  tone: 'leve' | 'intenso' | 'cuidado';
};

type Metamour = {
  id: number;
  name: string;
  connectionType?: ConnectionType;
  context: string;
  metamours?: Metamour[];
};

type PolyLink = {
  id: number;
  targetName: string;
  polyType?: PolyLinkType;
  connectionType: ConnectionType;
  context: string;
};

type ConnectionType = 'romântico' | 'sexual' | 'amizade colorida' | 'crush' | 'metamore' | 'cuidado';
type PolyLinkType = 'trio' | 'quarteto' | 'amor entre vínculos' | 'rede de cuidado' | 'conexão paralela' | 'polivínculo';
type AgreementType = 'solo poly' | 'anarquia relacional' | 'casal aberto' | 'poliamor' | 'pausa combinada' | 'exploração';

type Person = {
  id: number;
  name: string;
  pronouns: string;
  age: number;
  photo: string;
  profession: string;
  music: string;
  sign: string;
  city: string;
  relationshipStyle: string;
  connection: string;
  connectionType: ConnectionType;
  agreementType: AgreementType;
  consent: string;
  needs: string;
  boundaries: string;
  health: string;
  communication: string;
  notes: string;
  nextDate?: string;
  status: 'ativo' | 'pausa' | 'curioso';
  tags: string[];
  metamours: Metamour[];
  polyLinks?: PolyLink[];
  dates: DateEntry[];
};

type Page = 'inicio' | 'mapa' | 'agenda' | 'rede' | 'consultas' | 'perfis' | 'acordos';

type PersonForm = {
  name: string;
  pronouns: string;
  age: string;
  profession: string;
  music: string;
  sign: string;
  city: string;
  relationshipStyle: string;
  connection: string;
  connectionType: ConnectionType;
  agreementType: AgreementType;
  consent: string;
  boundaries: string;
  health: string;
  communication: string;
  notes: string;
  tags: string;
  metamours: string;
  polyLinks: string;
};

type DateForm = {
  personId: string;
  title: string;
  date: string;
  tone: DateEntry['tone'];
};

type GraphNode = SimulationNodeDatum & {
  id: string;
  label: string;
  kind: 'self' | 'person' | 'metamour';
  radius: number;
  person?: Person;
  photo?: string;
  depth?: number;
  connectionType?: ConnectionType;
};

type GraphLink = {
  id: string;
  source: string | GraphNode;
  target: string | GraphNode;
  kind: 'direct' | 'poly' | 'metamour';
  label: string;
  className: string;
};

type PositionedGraph = {
  nodes: GraphNode[];
  links: GraphLink[];
};

type LinkPosition = {
  source: GraphNode;
  target: GraphNode;
  link: GraphLink;
  midX: number;
  midY: number;
};

type QueryPreviewNode = SimulationNodeDatum & {
  id: string;
  label: string;
  kind: string;
  radius: number;
};

type QueryPreviewLink = {
  id: string;
  source: string | QueryPreviewNode;
  target: string | QueryPreviewNode;
  label: string;
  kind: string;
};

type QueryPreviewGraph = {
  nodes: QueryPreviewNode[];
  links: QueryPreviewLink[];
};

const connectionTypes: ConnectionType[] = ['romântico', 'sexual', 'amizade colorida', 'crush', 'metamore', 'cuidado'];
const polyLinkTypes: PolyLinkType[] = ['trio', 'quarteto', 'amor entre vínculos', 'rede de cuidado', 'conexão paralela', 'polivínculo'];
const agreementTypes: AgreementType[] = ['solo poly', 'anarquia relacional', 'casal aberto', 'poliamor', 'pausa combinada', 'exploração'];
const storageKey = 'constela.people.v3';
const homePhrases = [
  'Sua vida afetiva com contexto, não com suposições.',
  'Acordos, dates e limites no mesmo lugar.',
  'Um espaço seguro para vozes queer e não-monogâmicas.',
  'Cada afeto, uma estrela em sua constelação.',
  'Um polículo legível para cuidar melhor da sua rede.',
  'Metamores, combinados e check-ins sem perder o fio.',
];
const quoteLines = [
  '"Love is an action", lembra bell hooks. Aqui, ação vira combinados, cuidado e tempo.',
  'Bauman falou da liquidez; Constela responde com memória, revisão e responsabilidade.',
  'Audre Lorde ensinou que cuidado também é prática política. Aqui, ele cabe na agenda.',
  'Famílias escolhidas também precisam de contexto, combinados e espaço para mudar.',
  'Afeto livre não é afeto sem registro: é liberdade com conversa suficiente.',
];

const starterPeople: Person[] = [
  {
    id: 1,
    name: 'Lia Monteiro',
    pronouns: 'ela/dela',
    age: 28,
    photo: 'https://api.dicebear.com/10.x/thumbs/svg?seed=Lia%20Monteiro',
    profession: 'UX researcher',
    music: 'synthpop, tecnobrega, Liniker',
    sign: 'Aquário',
    city: 'São Paulo',
    relationshipStyle: 'solo poly',
    connection: 'romântico-afetivo',
    connectionType: 'romântico',
    agreementType: 'solo poly',
    consent: 'check-in semanal e combinados por escrito',
    needs: 'tempo de qualidade, previsibilidade, autonomia',
    boundaries: 'sem surpresa em eventos com metamores',
    health: 'testes trimestrais, conversa franca sobre risco',
    communication: 'áudio curto, calendário compartilhado',
    notes: 'Adora cinemas de rua e bares com pista pequena.',
    nextDate: '2026-06-18',
    status: 'ativo',
    tags: ['baixo drama', 'dança', 'metamores'],
    metamours: [
      {
        id: 1001,
        name: 'Bia',
        connectionType: 'romântico',
        context: 'metamore cordial, encontros em eventos',
        metamours: [{ id: 10011, name: 'Lari', connectionType: 'cuidado', context: 'rede de apoio de Bia' }],
      },
      { id: 1002, name: 'Rafa', connectionType: 'cuidado', context: 'amizade da rede, avisos combinados' },
    ],
    polyLinks: [
      { id: 1101, targetName: 'Noah Reis', polyType: 'trio', connectionType: 'amizade colorida', context: 'trio possível com conversas explícitas' },
      { id: 1102, targetName: 'Renata Wu', polyType: 'amor entre vínculos', connectionType: 'romântico', context: 'amor antigo em pausa cordial' },
      { id: 1103, targetName: 'Tami Nogueira', polyType: 'trio', connectionType: 'romântico', context: 'trio Lia-Noah-Tami em negociação de agenda' },
    ],
    dates: [
      { id: 101, date: '2026-06-18', title: 'Mostra queer + vinho', tone: 'leve' },
      { id: 102, date: '2026-06-25', title: 'Check-in de acordos', tone: 'cuidado' },
    ],
  },
  {
    id: 2,
    name: 'Noah Reis',
    pronouns: 'ele/dele',
    age: 31,
    photo: 'https://api.dicebear.com/10.x/thumbs/svg?seed=Noah%20Reis',
    profession: 'barista e produtor cultural',
    music: 'jazz, house, Milton Nascimento',
    sign: 'Libra',
    city: 'Belo Horizonte',
    relationshipStyle: 'anarquia relacional',
    connection: 'amizade colorida',
    connectionType: 'amizade colorida',
    agreementType: 'anarquia relacional',
    consent: 'perguntar antes de intensificar contato físico',
    needs: 'leveza, humor, honestidade direta',
    boundaries: 'não dormir junto em dias de trabalho cedo',
    health: 'PrEP, testes bimestrais',
    communication: 'mensagens objetivas, sem cobrança de resposta',
    notes: 'Tem repertório ótimo de cafés e festas independentes.',
    nextDate: '2026-06-21',
    status: 'curioso',
    tags: ['café', 'RA', 'sem pressa'],
    metamours: [
      { id: 2001, name: 'Caio', connectionType: 'romântico', context: 'parceria de Noah, sem convivência direta' },
    ],
    polyLinks: [
      { id: 2101, targetName: 'Tami Nogueira', polyType: 'trio', connectionType: 'sexual', context: 'trio Lia-Noah-Tami em negociação de agenda' },
      { id: 2102, targetName: 'Sol Ramos', polyType: 'quarteto', connectionType: 'crush', context: 'quarteto Lia-Noah-Tami-Sol em estudo, sem acordo estável' },
    ],
    dates: [
      { id: 201, date: '2026-06-21', title: 'Café e feira gráfica', tone: 'leve' },
      { id: 202, date: '2026-07-02', title: 'Conversa sobre expectativas', tone: 'cuidado' },
    ],
  },
  {
    id: 3,
    name: 'Mika Azevedo',
    pronouns: 'elu/delu',
    age: 26,
    photo: 'https://api.dicebear.com/10.x/thumbs/svg?seed=Mika%20Azevedo',
    profession: 'tatuadore',
    music: 'punk, funk mandelão, pop triste',
    sign: 'Escorpião',
    city: 'Rio de Janeiro',
    relationshipStyle: 'poliamor com rede de cuidado',
    connection: 'crush em exploração',
    connectionType: 'crush',
    agreementType: 'exploração',
    consent: 'negociar aftercare e exposição pública',
    needs: 'presença, toque consensual, criatividade',
    boundaries: 'sem fotos sem pedir',
    health: 'barreiras combinadas e atualização após dates',
    communication: 'memes, ligação quando assunto pesa',
    notes: 'Faz playlists com nomes dramáticos e cozinha muito bem.',
    nextDate: '2026-06-19',
    status: 'ativo',
    tags: ['arte', 'aftercare', 'playlist'],
    metamours: [
      {
        id: 3001,
        name: 'Jules',
        connectionType: 'cuidado',
        context: 'metamore próximo, check-in em festas',
        metamours: [{ id: 30011, name: 'Ari', connectionType: 'crush', context: 'crush de Jules, sem contato direto' }],
      },
    ],
    polyLinks: [
      { id: 3101, targetName: 'Tami Nogueira', polyType: 'amor entre vínculos', connectionType: 'romântico', context: 'polivínculo em conversa' },
      { id: 3102, targetName: 'Sol Ramos', polyType: 'quarteto', connectionType: 'crush', context: 'quarteto Mika-Sol-Noah-Tami em exploração leve' },
    ],
    dates: [
      { id: 301, date: '2026-06-19', title: 'Jantar em casa', tone: 'intenso' },
      { id: 302, date: '2026-06-22', title: 'Aftercare e descanso', tone: 'cuidado' },
    ],
  },
  {
    id: 4,
    name: 'Tami Nogueira',
    pronouns: 'ela/elu',
    age: 34,
    photo: 'https://api.dicebear.com/10.x/thumbs/svg?seed=Tami%20Nogueira',
    profession: 'advogada trabalhista',
    music: 'R&B, pagode, Beyoncé',
    sign: 'Capricórnio',
    city: 'Curitiba',
    relationshipStyle: 'casal aberto ético',
    connection: 'date recorrente',
    connectionType: 'sexual',
    agreementType: 'casal aberto',
    consent: 'avisos antes e depois de dates com pernoite',
    needs: 'clareza, agenda, cuidado sexual',
    boundaries: 'não topa triangulação emocional',
    health: 'testes em dia, conversa sobre fluidos',
    communication: 'texto detalhado e calendário',
    notes: 'Gosta de planos com reserva e saída para conversar.',
    nextDate: '2026-06-24',
    status: 'pausa',
    tags: ['agenda', 'pagode', 'clareza'],
    metamours: [
      { id: 4001, name: 'Marina', connectionType: 'romântico', context: 'parceria principal, acordo de aviso prévio' },
      { id: 4002, name: 'Dri', connectionType: 'metamore', context: 'rede social compartilhada' },
    ],
    polyLinks: [
      { id: 4101, targetName: 'Mika Azevedo', polyType: 'amor entre vínculos', connectionType: 'romântico', context: 'vínculo próprio fora de você' },
    ],
    dates: [
      { id: 401, date: '2026-06-24', title: 'Bar de pagode', tone: 'leve' },
      { id: 402, date: '2026-07-01', title: 'Revisão de pausa', tone: 'cuidado' },
    ],
  },
  {
    id: 5,
    name: 'Gael Ferreira',
    pronouns: 'ele/elu',
    age: 29,
    photo: 'https://api.dicebear.com/10.x/thumbs/svg?seed=Gael%20Ferreira',
    profession: 'desenvolvedore front-end',
    music: 'hyperpop, indie brasileiro, baile funk',
    sign: 'Gêmeos',
    city: 'Recife',
    relationshipStyle: 'poliamor não hierárquico',
    connection: 'vínculo sexual-afetivo em construção',
    connectionType: 'sexual',
    agreementType: 'poliamor',
    consent: 'conversa antes de dates com pernoite e atualização sobre barreiras',
    needs: 'leveza, presença digital, honestidade sobre agenda',
    boundaries: 'não curte cobrança em horário de trabalho',
    health: 'testes trimestrais e combinados de barreira',
    communication: 'mensagens longas à noite',
    notes: 'Gosta de cozinhar ouvindo playlists caóticas.',
    nextDate: '2026-07-04',
    status: 'ativo',
    tags: ['tech', 'cozinha', 'não hierárquico'],
    metamours: [
      { id: 5001, name: 'Nina', connectionType: 'sexual', context: 'metamore conhecida, boa convivência' },
    ],
    polyLinks: [
      { id: 5101, targetName: 'Íris Campos', polyType: 'rede de cuidado', connectionType: 'cuidado', context: 'rede de apoio e afeto' },
    ],
    dates: [
      { id: 501, date: '2026-07-04', title: 'Noite de massas', tone: 'leve' },
    ],
  },
  {
    id: 6,
    name: 'Íris Campos',
    pronouns: 'ela/dela',
    age: 33,
    photo: 'https://api.dicebear.com/10.x/thumbs/svg?seed=Iris%20Campos',
    profession: 'psicóloga social',
    music: 'MPB, afrobeat, Gal Costa',
    sign: 'Peixes',
    city: 'Salvador',
    relationshipStyle: 'anarquia relacional',
    connection: 'amizade íntima com cuidado',
    connectionType: 'cuidado',
    agreementType: 'anarquia relacional',
    consent: 'nomear expectativas antes de mudar o tom do vínculo',
    needs: 'escuta, tempo sem pressa, reciprocidade',
    boundaries: 'sem romantização automática do cuidado',
    health: 'conversas abertas antes de intimidade sexual',
    communication: 'ligações combinadas',
    notes: 'Tem uma leitura muito generosa das redes de afeto.',
    nextDate: '2026-07-08',
    status: 'curioso',
    tags: ['cuidado', 'RA', 'conversa'],
    metamours: [],
    polyLinks: [
      { id: 6102, targetName: 'Renata Wu', polyType: 'rede de cuidado', connectionType: 'cuidado', context: 'rede de cuidado durante pausa' },
    ],
    dates: [
      { id: 601, date: '2026-07-08', title: 'Caminhada e conversa', tone: 'cuidado' },
    ],
  },
  {
    id: 7,
    name: 'Sol Ramos',
    pronouns: 'elu/delu',
    age: 24,
    photo: 'https://api.dicebear.com/10.x/thumbs/svg?seed=Sol%20Ramos',
    profession: 'DJ e estudante',
    music: 'house, pop latino, ballroom',
    sign: 'Leão',
    city: 'Porto Alegre',
    relationshipStyle: 'exploração aberta',
    connection: 'crush de pista',
    connectionType: 'crush',
    agreementType: 'exploração',
    consent: 'ir devagar e confirmar exposição pública',
    needs: 'diversão, autonomia, flerte leve',
    boundaries: 'sem pressão por frequência',
    health: 'alinhamento antes de sexo',
    communication: 'DMs e memes',
    notes: 'Tem energia ótima em rolês, ainda em fase de conhecer.',
    nextDate: '2026-07-10',
    status: 'curioso',
    tags: ['pista', 'leve', 'flerte'],
    metamours: [
      { id: 7001, name: 'Luna', connectionType: 'sexual', context: 'ficante recorrente, ainda sem contato direto' },
    ],
    polyLinks: [
      { id: 7102, targetName: 'Gael Ferreira', polyType: 'quarteto', connectionType: 'amizade colorida', context: 'quarteto Gael-Sol-Noah-Mika com baixa frequência' },
    ],
    dates: [
      { id: 701, date: '2026-07-10', title: 'Festa independente', tone: 'intenso' },
    ],
  },
  {
    id: 8,
    name: 'Renata Wu',
    pronouns: 'ela/dela',
    age: 36,
    photo: 'https://api.dicebear.com/10.x/thumbs/svg?seed=Renata%20Wu',
    profession: 'editora de vídeo',
    music: 'trip hop, k-pop, Marina Sena',
    sign: 'Virgem',
    city: 'Florianópolis',
    relationshipStyle: 'pausa combinada',
    connection: 'vínculo afetivo em pausa',
    connectionType: 'romântico',
    agreementType: 'pausa combinada',
    consent: 'retomar conversa depois de duas semanas sem cobrança',
    needs: 'espaço, clareza, gentileza',
    boundaries: 'não discutir relação por mensagem longa',
    health: 'sem intimidade sexual durante a pausa',
    communication: 'check-in breve aos domingos',
    notes: 'Pausa está funcionando melhor com combinados bem objetivos.',
    nextDate: '2026-07-14',
    status: 'pausa',
    tags: ['pausa', 'clareza', 'check-in'],
    metamours: [
      { id: 8001, name: 'Theo', connectionType: 'romântico', context: 'parceria nova, sem integração por enquanto' },
    ],
    polyLinks: [
      { id: 8102, targetName: 'Íris Campos', polyType: 'rede de cuidado', connectionType: 'cuidado', context: 'rede de cuidado durante pausa' },
    ],
    dates: [
      { id: 801, date: '2026-07-14', title: 'Revisão da pausa', tone: 'cuidado' },
    ],
  },
];

const emptyForm: PersonForm = {
  name: '',
  pronouns: '',
  age: '',
  profession: '',
  music: '',
  sign: '',
  city: '',
  relationshipStyle: '',
  connection: '',
  connectionType: 'crush',
  agreementType: 'exploração',
  consent: '',
  boundaries: '',
  health: '',
  communication: '',
  notes: '',
  tags: '',
  metamours: '',
  polyLinks: '',
};

const emptyDateForm: DateForm = {
  personId: '1',
  title: '',
  date: '2026-06-30',
  tone: 'leve',
};

const navItems: { page: Page; label: string; icon: typeof Home }[] = [
  { page: 'inicio', label: 'Início', icon: Home },
  { page: 'mapa', label: 'Vínculos', icon: Table2 },
  { page: 'agenda', label: 'Agenda', icon: CalendarDays },
  { page: 'rede', label: 'Polículo', icon: Network },
  { page: 'consultas', label: 'Consultas', icon: Search },
  { page: 'perfis', label: 'Perfis', icon: UserRound },
  { page: 'acordos', label: 'Acordos', icon: HeartHandshake },
];

export const App = () => {
  const [page, setPage] = useState<Page>('inicio');
  const [people, setPeople] = useState<Person[]>(() => loadPeople());
  const [selectedId, setSelectedId] = useState(starterPeople[0].id);
  const [form, setForm] = useState<PersonForm>(emptyForm);
  const [editingPersonId, setEditingPersonId] = useState<number | null>(null);
  const [dateForm, setDateForm] = useState<DateForm>(emptyDateForm);
  const [editingDate, setEditingDate] = useState<{ personId: number; dateId: number } | null>(null);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const importInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(people));
  }, [people]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setQuoteIndex((current) => (current + 1) % quoteLines.length);
    }, 5200);

    return () => window.clearInterval(timer);
  }, []);

  const timeline = useMemo(
    () =>
      people.flatMap((person) =>
        person.dates.map((entry) => ({
          ...entry,
          personId: person.id,
          person: person.name,
          photo: person.photo,
          agreementType: person.agreementType,
          connectionType: person.connectionType,
        })),
      ),
    [people],
  );

  const selectedPerson = people.find((person) => person.id === selectedId) ?? people[0];

  const resetMockup = () => {
    if (typeof window !== 'undefined') {
      // clear persisted data and reset to starter people
      localStorage.removeItem(storageKey);
      setPeople(starterPeople);
      setSelectedId(starterPeople[0].id);
    }
  };

  const clearAllData = () => {
    if (typeof window !== 'undefined') {
      // remove persisted data, clear in-memory list and reload to ensure clean state
      localStorage.removeItem(storageKey);
      setPeople([]);
      setSelectedId(0);
      window.location.reload();
    }
  };

  const stats = [
    { label: 'vínculos comigo', value: people.length.toString(), icon: UsersRound },
    { label: 'dates marcados', value: timeline.length.toString(), icon: CalendarDays },
    { label: 'tipos de acordo', value: new Set(people.map((person) => person.agreementType)).size.toString(), icon: ShieldCheck },
    { label: 'cartas ativas', value: people.length.toString(), icon: HeartHandshake },
  ];

  const savePerson = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const saved = personFromForm(form, editingPersonId ?? Date.now());

    setPeople((current) =>
      editingPersonId
        ? current.map((person) => (person.id === editingPersonId ? { ...saved, photo: person.photo, dates: person.dates, nextDate: deriveNextDate(person.dates) } : person))
        : current.concat(saved),
    );
    setSelectedId(saved.id);
    setForm(emptyForm);
    setEditingPersonId(null);
    setPage('perfis');
  };

  const editPerson = (person: Person) => {
    setForm(formFromPerson(person));
    setEditingPersonId(person.id);
    setSelectedId(person.id);
    setPage('mapa');
  };

  const deletePerson = (personId: number) => {
    setPeople((current) => {
      const deleted = current.find((person) => person.id === personId);
      if (!deleted) return current;
      const deletedName = normalizeName(deleted.name);
      return current
        .filter((person) => person.id !== personId)
        .map((person) => ({
          ...person,
          polyLinks: (person.polyLinks ?? []).filter((link) => normalizeName(link.targetName) !== deletedName),
        }));
    });
    if (selectedId === personId) {
      setSelectedId(people.find((person) => person.id !== personId)?.id ?? 0);
    }
    setEditingPersonId(null);
  };

  const cancelPersonEdit = () => {
    setForm(emptyForm);
    setEditingPersonId(null);
  };

  const saveDate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const personId = Number(dateForm.personId);
    const dateEntry: DateEntry = {
      id: editingDate?.dateId ?? Date.now(),
      title: dateForm.title.trim() || 'Date sem título',
      date: dateForm.date,
      tone: dateForm.tone,
    };

    setPeople((current) =>
      current.map((person) => {
        if (person.id !== personId) return person;
        const dates = editingDate
          ? person.dates.map((item) => (item.id === editingDate.dateId ? dateEntry : item))
          : person.dates.concat(dateEntry);

        return { ...person, dates, nextDate: deriveNextDate(dates) };
      }),
    );
    setDateForm({ ...emptyDateForm, personId: people[0]?.id.toString() ?? '1' });
    setEditingDate(null);
  };

  const editDate = (item: TimelineItem) => {
    setDateForm({ personId: item.personId.toString(), title: item.title, date: item.date, tone: item.tone });
    setEditingDate({ personId: item.personId, dateId: item.id });
    setPage('agenda');
  };

  const deleteDate = (personId: number, dateId: number) => {
    setPeople((current) =>
      current.map((person) =>
        person.id === personId
          ? { ...person, dates: person.dates.filter((date) => date.id !== dateId), nextDate: deriveNextDate(person.dates.filter((date) => date.id !== dateId)) }
          : person,
      ),
    );
    if (editingDate?.dateId === dateId) setEditingDate(null);
  };

  const exportData = () => {
    const payload = JSON.stringify({ exportedAt: new Date().toISOString(), people }, null, 2);
    const url = URL.createObjectURL(new Blob([payload], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `constela-planilha-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const importData = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const importedPeople = Array.isArray(parsed) ? parsed : parsed.people;
        if (!Array.isArray(importedPeople)) throw new Error('Arquivo inválido');
        setPeople(importedPeople as Person[]);
        setSelectedId((importedPeople[0] as Person | undefined)?.id ?? 0);
        setPage('mapa');
      } catch {
        window.alert('Não foi possível importar este arquivo. Use um JSON exportado pelo Constela.');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  return (
    <main>
      <aside className="sidebar" aria-label="Navegação principal">
        <button className="brand" onClick={() => setPage('inicio')} type="button">
          <span className="brand-mark"><Sparkles size={18} /></span>
          <span>
            <strong>Constela</strong>
            <small>Minha planilha afetiva</small>
          </span>
        </button>
        <nav>
          {navItems.map(({ page: target, label, icon: Icon }) => (
            <button className={page === target ? 'active' : ''} key={target} onClick={() => setPage(target)} type="button">
              <Icon size={18} /> {label}
            </button>
          ))}
        </nav>
        <div className="quote">
          <Moon size={18} />
          <p>{quoteLines[quoteIndex]}</p>
        </div>
      </aside>

      <section className="workspace">
        {page === 'inicio' && (
          <HomePage
            setPage={setPage}
            exportData={exportData}
            requestImport={() => importInputRef.current?.click()}
            resetMockup={resetMockup}
            clearAllData={clearAllData}
          />
        )}
        {page === 'mapa' && (
          <MapPage
            people={people}
            stats={stats}
            form={form}
            editingPersonId={editingPersonId}
            setForm={setForm}
            savePerson={savePerson}
            editPerson={editPerson}
            deletePerson={deletePerson}
            cancelPersonEdit={cancelPersonEdit}
            setSelectedId={setSelectedId}
            setPage={setPage}
          />
        )}
        {page === 'agenda' && (
          <AgendaPage
            people={people}
            timeline={timeline}
            dateForm={dateForm}
            editingDate={editingDate}
            setDateForm={setDateForm}
            saveDate={saveDate}
            editDate={editDate}
            deleteDate={deleteDate}
            cancelDateEdit={() => {
              setDateForm({ ...emptyDateForm, personId: people[0]?.id.toString() ?? '1' });
              setEditingDate(null);
            }}
          />
        )}
        {page === 'rede' && <NetworkPage people={people} selectedId={selectedId} setSelectedId={setSelectedId} setPage={setPage} />}
        {page === 'consultas' && <QueriesPage people={people} />}
        {page === 'perfis' && selectedPerson && (
          <ProfilesPage people={people} selectedPerson={selectedPerson} setSelectedId={setSelectedId} editPerson={editPerson} />
        )}
        {page === 'acordos' && <AgreementsPage people={people} editPerson={editPerson} />}
      </section>
      <input ref={importInputRef} className="file-input" type="file" accept="application/json" onChange={importData} />
    </main>
  );
};

type TimelineItem = DateEntry & {
  personId: number;
  person: string;
  photo: string;
  agreementType: AgreementType;
  connectionType: ConnectionType;
};

const HomePage = ({
  setPage,
  exportData,
  requestImport,
  resetMockup,
  clearAllData,
}: {
  setPage: (page: Page) => void;
  exportData: () => void;
  requestImport: () => void;
  resetMockup: () => void;
  clearAllData: () => void;
}) => (
  <>
    <header className="hero">
      <div className="hero-copy">
        <p className="eyebrow">Sua planilha afetiva pessoal</p>
        <h1>Controle como você se relaciona com cada pessoa.</h1>
        <p>
          Constela é um protótipo conceitual de planilha afetiva para registrar vínculos, dates, tipos de conexão e acordos relacionais sem perder consentimento, contexto e cuidado.
        </p>
        <div className="hero-actions">
          <button className="primary" onClick={() => setPage('mapa')} type="button"><Table2 size={18} /> Abrir vínculos</button>
          <button onClick={() => setPage('rede')} type="button"><Network size={18} /> Ver meu polículo</button>
        </div>
        <div className="local-actions" aria-label="Ações locais da planilha">
          <button onClick={exportData} type="button"><Download size={17} /> Baixar meus dados</button>
            <button onClick={requestImport} type="button"><Upload size={17} /> Importar dados</button>
          <button className="ghost-button" onClick={() => {
            if (window.confirm('Resetar dados? Isso removerá alterações locais e restaurará os dados de exemplo.')) {
              resetMockup();
            }
          }} type="button">Resetar dados</button>
          <button className="ghost-button" onClick={() => {
            if (window.confirm('Limpar dados? Isso deixará a planilha vazia, sem o mockup de exemplo. A página será recarregada.')) {
              clearAllData();
            }
          }} type="button">Limpar dados</button>
        </div>
      </div>
      <div className="phrase-marquee" aria-label="Frases sobre o produto">
        <div>
          {[...homePhrases, ...homePhrases].map((phrase, index) => <span key={`${phrase}-${index}`}>{phrase}</span>)}
        </div>
      </div>
    </header>
  </>
);

const MapPage = ({
  people,
  stats,
  form,
  editingPersonId,
  setForm,
  savePerson,
  editPerson,
  deletePerson,
  cancelPersonEdit,
  setSelectedId,
  setPage,
}: {
  people: Person[];
  stats: { label: string; value: string; icon: typeof UsersRound }[];
  form: PersonForm;
  editingPersonId: number | null;
  setForm: (form: PersonForm) => void;
  savePerson: (event: FormEvent<HTMLFormElement>) => void;
  editPerson: (person: Person) => void;
  deletePerson: (personId: number) => void;
  cancelPersonEdit: () => void;
  setSelectedId: (id: number) => void;
  setPage: (page: Page) => void;
}) => (
  <>
    <PageHeader
      eyebrow="Minha planilha"
      title="Vínculos comigo"
      copy="Cadastre quem você conhece, que tipo de conexão existe e quais acordos sustentam esse vínculo. Dates são eventos separados, criados na Agenda."
    />

    <section className="stats-grid" aria-label="Resumo">
      {stats.map(({ label, value, icon: Icon }) => (
        <article className="stat" key={label}>
          <Icon size={20} />
          <strong>{value}</strong>
          <span>{label}</span>
        </article>
      ))}
    </section>

    <section className="board">
      <div className="table" role="table" aria-label="Vínculos afetivos comigo">
        <div className="table-row table-head" role="row">
          <span>Pessoa</span>
          <span>Contexto</span>
          <span>Agenda</span>
          <span>Acordos</span>
          <span>Ações</span>
        </div>
        {people.map((person) => (
          <article className="table-row person-row" role="row" key={person.id}>
            <div className="person-cell">
              <img src={person.photo} alt={`Foto de ${person.name}`} />
              <div className="person-identity">
                <strong>{person.name}</strong>
                <small>{person.pronouns} - {person.age} - {person.sign}</small>
              </div>
            </div>
            <div>
              <strong>{person.connectionType}</strong>
              <small>{person.profession} - {person.music}</small>
              <div className="tagline"><Tags size={14} /> {person.tags.join(', ') || 'sem etiquetas'}</div>
            </div>
            <div>
              <strong>{person.nextDate ? formatDate(person.nextDate) : 'sem date'}</strong>
              <small>{person.city} - {person.connection}</small>
            </div>
            <div>
              <strong>{person.agreementType}</strong>
              <small>{person.consent}</small>
              <MetamourSummary metamours={person.metamours ?? []} />
              <PolyLinkSummary links={person.polyLinks ?? []} />
            </div>
            <div className="row-actions">
              <button className="icon-button" onClick={() => { setSelectedId(person.id); setPage('perfis'); }} type="button" aria-label={`Abrir perfil de ${person.name}`}>
                <ArrowRight size={17} />
              </button>
              <button className="icon-button" onClick={() => editPerson(person)} type="button" aria-label={`Editar ${person.name}`}>
                <Pencil size={17} />
              </button>
              <button className="icon-button danger" onClick={() => deletePerson(person.id)} type="button" aria-label={`Apagar ${person.name}`}>
                <Trash2 size={17} />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>

    <section className="form-panel">
      <div className="form-heading">
        <div>
          <p className="eyebrow">{editingPersonId ? 'Editar registro' : 'Novo registro'}</p>
          <h2>{editingPersonId ? 'Atualizar vínculo' : 'Criar vínculo'}</h2>
        </div>
        {editingPersonId && <button className="ghost-button" onClick={cancelPersonEdit} type="button"><X size={17} /> Cancelar</button>}
      </div>
      <form className="record-form" onSubmit={savePerson}>
        <Input label="Nome" value={form.name} onChange={(value) => setForm({ ...form, name: value })} />
        <Input label="Pronomes" value={form.pronouns} onChange={(value) => setForm({ ...form, pronouns: value })} />
        <Input label="Idade" type="number" value={form.age} onChange={(value) => setForm({ ...form, age: value })} />
        <Input label="Profissão" value={form.profession} onChange={(value) => setForm({ ...form, profession: value })} />
        <Input label="Gosto musical" value={form.music} onChange={(value) => setForm({ ...form, music: value })} />
        <Input label="Signo" value={form.sign} onChange={(value) => setForm({ ...form, sign: value })} />
        <Input label="Cidade" value={form.city} onChange={(value) => setForm({ ...form, city: value })} />
        <Select label="Tipo de conexão comigo" value={form.connectionType} options={connectionTypes} onChange={(value) => setForm({ ...form, connectionType: value as ConnectionType })} />
        <Select label="Acordo relacional" value={form.agreementType} options={agreementTypes} onChange={(value) => setForm({ ...form, agreementType: value as AgreementType })} />
        <Input
          label="Descrição da conexão"
          value={form.connection}
          onChange={(value) => setForm({ ...form, connection: value })}
          help="Escreva em texto livre. Exemplo: dates leves, conversa afetiva e combinados claros."
        />
        <Input
          label="Etiquetas"
          value={form.tags}
          onChange={(value) => setForm({ ...form, tags: value })}
          help="Separe etiquetas com vírgula. Exemplo: dança, baixo drama, cuidado."
        />
        <Input
          label="Metamores"
          value={form.metamours}
          onChange={(value) => setForm({ ...form, metamours: value })}
          help="Use ; para separar pessoas, | para nome/tipo/contexto e > para encadear metamores. Exemplo: Bia | romântico | parceira de Lia > Lari | cuidado | rede de apoio."
        />
        <Input
          label="Polivínculos"
          value={form.polyLinks}
          onChange={(value) => setForm({ ...form, polyLinks: value })}
          help="Use Nome | tipo de polivínculo | tipo de conexão | contexto. Separe vários com ;. Exemplo: Noah Reis | trio | romântico | trio Lia-Noah-Tami."
        />
        <Input label="Estilo relacional" value={form.relationshipStyle} onChange={(value) => setForm({ ...form, relationshipStyle: value })} />
        <label className="field wide">
          Consentimento
          <textarea value={form.consent} onChange={(event) => setForm({ ...form, consent: event.target.value })} />
        </label>
        <label className="field wide">
          Limites
          <textarea value={form.boundaries} onChange={(event) => setForm({ ...form, boundaries: event.target.value })} />
        </label>
        <label className="field wide">
          Saúde e cuidado
          <textarea value={form.health} onChange={(event) => setForm({ ...form, health: event.target.value })} />
        </label>
        <label className="field wide">
          Comunicação
          <textarea value={form.communication} onChange={(event) => setForm({ ...form, communication: event.target.value })} />
        </label>
        <label className="field wide">
          Bio / notas
          <textarea value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} />
          <span className="field-help">Campo livre para memória afetiva, contexto pessoal ou observações que não cabem nos atributos estruturados.</span>
        </label>
        <button className="primary submit" type="submit"><Save size={18} /> {editingPersonId ? 'Salvar edição' : 'Salvar registro'}</button>
      </form>
    </section>
  </>
);

const AgendaPage = ({
  people,
  timeline,
  dateForm,
  editingDate,
  setDateForm,
  saveDate,
  editDate,
  deleteDate,
  cancelDateEdit,
}: {
  people: Person[];
  timeline: TimelineItem[];
  dateForm: DateForm;
  editingDate: { personId: number; dateId: number } | null;
  setDateForm: (form: DateForm) => void;
  saveDate: (event: FormEvent<HTMLFormElement>) => void;
  editDate: (item: TimelineItem) => void;
  deleteDate: (personId: number, dateId: number) => void;
  cancelDateEdit: () => void;
}) => (
  <>
    <PageHeader
      eyebrow="Calendário"
      title="Dates e check-ins"
      copy="Crie, edite e apague encontros, pausas, revisões de acordo e momentos de cuidado."
    />
    <section className="form-panel compact">
      <div className="form-heading">
        <div>
          <p className="eyebrow">{editingDate ? 'Editar date' : 'Novo date'}</p>
          <h2>{editingDate ? 'Atualizar agenda' : 'Adicionar agenda'}</h2>
        </div>
        {editingDate && <button className="ghost-button" onClick={cancelDateEdit} type="button"><X size={17} /> Cancelar</button>}
      </div>
      <form className="date-form" onSubmit={saveDate}>
        <label className="field">
          Pessoa
          <select value={dateForm.personId} onChange={(event) => setDateForm({ ...dateForm, personId: event.target.value })}>
            {people.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}
          </select>
        </label>
        <Input label="Título" value={dateForm.title} onChange={(value) => setDateForm({ ...dateForm, title: value })} />
        <Input label="Data" type="date" value={dateForm.date} onChange={(value) => setDateForm({ ...dateForm, date: value })} />
        <Select label="Tom" value={dateForm.tone} options={['leve', 'intenso', 'cuidado']} onChange={(value) => setDateForm({ ...dateForm, tone: value as DateEntry['tone'] })} />
        <button className="primary submit" type="submit"><Plus size={18} /> {editingDate ? 'Salvar date' : 'Criar date'}</button>
      </form>
    </section>
    <section className="lower-grid single">
      <article className="panel">
        <div className="panel-title">
          <CalendarDays size={20} />
          <h2>Próximos movimentos</h2>
        </div>
        <div className="timeline">
          {timeline.map((item) => (
            <div className={`event ${item.tone}`} key={`${item.personId}-${item.id}`}>
              <img src={item.photo} alt="" />
              <div>
                <strong>{item.title}</strong>
                <small>{formatDate(item.date)} - {item.person} - {item.connectionType} / {item.agreementType}</small>
              </div>
              <div className="row-actions">
                <button className="icon-button" onClick={() => editDate(item)} type="button" aria-label={`Editar date ${item.title}`}>
                  <Pencil size={17} />
                </button>
                <button className="icon-button danger" onClick={() => deleteDate(item.personId, item.id)} type="button" aria-label={`Apagar date ${item.title}`}>
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </article>
    </section>
  </>
);

const NetworkPage = ({
  people,
  selectedId,
  setSelectedId,
  setPage,
}: {
  people: Person[];
  selectedId: number;
  setSelectedId: (id: number) => void;
  setPage: (page: Page) => void;
}) => {
  const graphWidth = 900;
  const graphHeight = 660;
  const graph = useMemo(() => createForceGraph(people, selectedId, graphWidth, graphHeight), [people, selectedId]);
  const [activeEdgeId, setActiveEdgeId] = useState<string | null>(null);

  const selected = people.find((person) => person.id === selectedId) ?? people[0];
  const linkPositions = graph.links.flatMap((link): LinkPosition[] => {
    const source = typeof link.source === 'string' ? graph.nodes.find((node) => node.id === link.source) : link.source;
    const target = typeof link.target === 'string' ? graph.nodes.find((node) => node.id === link.target) : link.target;
    if (!source || !target) return [];
    const sx = nodeX(source, graphWidth);
    const sy = nodeY(source, graphHeight);
    const tx = nodeX(target, graphWidth);
    const ty = nodeY(target, graphHeight);
    const midXRaw = (sx + tx) / 2;
    const midYRaw = (sy + ty) / 2;
    const dx = tx - sx;
    const dy = ty - sy;
    const len = Math.hypot(dx, dy) || 1;
    // perpendicular normalized vector
    const nx = -dy / len;
    const ny = dx / len;
    // dynamic perpendicular offset: base by link kind, scaled by node sizes and label length
    const baseOffset = link.kind === 'poly' ? 28 : link.kind === 'metamour' ? 18 : 12;
    const labelLen = String(link.label ?? '').length;
    const extra = Math.min(80, ((source.radius ?? 20) + (target.radius ?? 20)) / 2 + labelLen * 1.8);
    let finalOffset = Math.max(baseOffset, extra);

    // direction: push labels outward from center for readability
    const cx = graphWidth / 2;
    const cy = graphHeight / 2;
    const dot = (midXRaw - cx) * nx + (midYRaw - cy) * ny;
    const direction = dot >= 0 ? 1 : -1;
    finalOffset = finalOffset * direction;

    const midX = midXRaw + nx * finalOffset;
    const midY = midYRaw + ny * finalOffset;

    return [{ source, target, link, midX, midY }];
  });
  const activeEdge = linkPositions.find(({ link }) => link.id === activeEdgeId) ??
    linkPositions.find(({ link, target }) => link.kind === 'direct' && target.id === `person-${selectedId}`) ??
    null;

  return (
    <>
      <PageHeader
        eyebrow="Minha rede de grafo"
        title="Polículo"
        copy="O centro é você. Cada aresta mostra como você se relaciona com uma pessoa e qual acordo sustenta esse vínculo."
      />
      <section className="graph-shell">
        <svg className="poly-graph" viewBox={`0 0 ${graphWidth} ${graphHeight}`} role="img" aria-label="Grafo do meu polículo">
          {linkPositions.map(({ source, target, link, midX, midY }) => {
            const sx = nodeX(source, graphWidth);
            const sy = nodeY(source, graphHeight);
            const tx = nodeX(target, graphWidth);
            const ty = nodeY(target, graphHeight);
            const safeId = `path-${String(link.id).replace(/[^a-zA-Z0-9-_]/g, '-')}`;
            return (
              <EdgeElement
                key={link.id}
                link={link}
                sx={sx}
                sy={sy}
                tx={tx}
                ty={ty}
                midX={midX}
                midY={midY}
                safeId={safeId}
                sourceLabel={source.label}
                targetLabel={target.label}
                isActive={activeEdge?.link.id === link.id}
                onSelect={() => setActiveEdgeId(link.id)}
              />
            );
          })}
          {graph.nodes.map((node) => (
            <g
              className={`graph-node ${node.kind}${node.person?.id === selectedId ? ' selected' : ''}${node.kind === 'metamour' ? ` metamour-node${node.depth ? ' depth-' + node.depth : ''}` : ''}`}
              key={node.id}
              onClick={() => {
                if (!node.person) return;
                setSelectedId(node.person.id);
                setActiveEdgeId(null);
              }}
            >
              <circle cx={nodeX(node, graphWidth)} cy={nodeY(node, graphHeight)} r={node.radius} />
              {node.photo && <image href={node.photo} x={nodeX(node, graphWidth) - 22} y={nodeY(node, graphHeight) - 22} width="44" height="44" clipPath="inset(0 round 7px)" />}
              <text x={nodeX(node, graphWidth)} y={nodeY(node, graphHeight) + node.radius + 18}>{node.label}</text>
              {node.kind === 'metamour' && node.connectionType && <text className="metamour-type" x={nodeX(node, graphWidth)} y={nodeY(node, graphHeight) - node.radius - 8}>{node.connectionType}</text>}
              <title>{node.kind === 'metamour' ? `${node.label}: nó sem perfil` : node.label}</title>
            </g>
          ))}
        </svg>
        <aside className="network-detail">
          <div className="legend">
            {agreementTypes.map((type) => <span className={agreementClass(type)} key={type}>{type}</span>)}
            <span className="legend-poly-link">relação entre afetos</span>
          </div>
          {people.map((person) => (
            <button className={person.id === selectedId ? 'active network-person' : 'network-person'} key={person.id} onClick={() => { setSelectedId(person.id); setActiveEdgeId(null); }} type="button">
              <img src={person.photo} alt="" />
              <span>
                <strong>{person.name}</strong>
                <small>{person.connectionType} - {person.agreementType}</small>
              </span>
            </button>
          ))}
          {selected && (
            <div className="detail">
              <span>Acordo selecionado</span>
              <strong>{selected.consent}</strong>
              <MetamourSummary metamours={selected.metamours ?? []} />
              <PolyLinkSummary links={selected.polyLinks ?? []} />
            </div>
          )}
          {activeEdge && <EdgeDetail edge={activeEdge} />}
          <button className="primary" onClick={() => setPage('perfis')} type="button"><UserRound size={18} /> Abrir perfil</button>
        </aside>
      </section>
    </>
  );
};

const EdgeDetail = ({ edge }: { edge: LinkPosition }) => {
  const source = graphNodeDisplayName(edge.source);
  const target = graphNodeDisplayName(edge.target);
  const kindLabel = edge.link.kind === 'direct'
    ? 'vínculo direto'
    : edge.link.kind === 'poly'
      ? 'polivínculo'
      : 'metamor';
  const supportingCopy = edge.link.kind === 'direct'
    ? 'Esta aresta existe enquanto a pessoa estiver cadastrada como vínculo direto.'
    : edge.link.kind === 'poly'
      ? 'Esta aresta representa uma relação entre vínculos cadastrados e pode entrar, mudar ou sair do grafo.'
      : 'Esta aresta conecta um vínculo direto a uma pessoa sem perfil completo.';

  return (
    <div className="detail edge-detail-card">
      <span>Aresta selecionada</span>
      <strong>{`${source} -> ${target}`}</strong>
      <p>{kindLabel} / {edge.link.label}</p>
      <small>{supportingCopy}</small>
    </div>
  );
};

const ProfilesPage = ({
  people,
  selectedPerson,
  setSelectedId,
  editPerson,
}: {
  people: Person[];
  selectedPerson: Person;
  setSelectedId: (id: number) => void;
  editPerson: (person: Person) => void;
}) => (
  <>
    <PageHeader
      eyebrow="Perfis"
      title={selectedPerson.name}
      copy="Cada pessoa tem um espaço próprio para contexto, cuidado, acordos e memória afetiva."
    />
    <section className="profile-layout">
      <aside className="profile-list">
        {people.map((person) => (
          <button className={person.id === selectedPerson.id ? 'active profile-tab' : 'profile-tab'} key={person.id} onClick={() => setSelectedId(person.id)} type="button">
            <img src={person.photo} alt="" />
            <span>{person.name}</span>
          </button>
        ))}
      </aside>
      <article className="profile-card">
        <img className="profile-photo" src={selectedPerson.photo} alt={`Foto de ${selectedPerson.name}`} />
        <div className="profile-main">
          <p className="eyebrow">{selectedPerson.pronouns} - {selectedPerson.age} - {selectedPerson.sign}</p>
          <h2>{selectedPerson.name}</h2>
          <p>{selectedPerson.notes}</p>
          <div className="chips">
            {selectedPerson.tags.map((tag) => <span key={tag}>{tag}</span>)}
          </div>
          <button className="primary profile-edit" onClick={() => editPerson(selectedPerson)} type="button"><Pencil size={17} /> Editar vínculo</button>
        </div>
        <div className="profile-grid">
          <Detail label="Tipo de conexão comigo" value={selectedPerson.connectionType} />
          <Detail label="Acordo relacional" value={selectedPerson.agreementType} />
          <Detail label="Profissão" value={selectedPerson.profession} />
          <Detail label="Cidade" value={selectedPerson.city} />
          <Detail label="Gosto musical" value={selectedPerson.music} />
          <Detail label="Estilo relacional" value={selectedPerson.relationshipStyle} />
          <Detail label="Descrição da conexão" value={selectedPerson.connection} />
          <Detail label="Polivínculos" value={formatPolyLinks(selectedPerson.polyLinks ?? [])} />
          <Detail label="Próximo date" value={selectedPerson.nextDate ? formatDate(selectedPerson.nextDate) : 'sem date'} />
          <Detail label="Consentimento" value={selectedPerson.consent} />
          <Detail label="Limites" value={selectedPerson.boundaries} />
          <Detail label="Saúde" value={selectedPerson.health} />
          <Detail label="Comunicação" value={selectedPerson.communication} />
        </div>
        <section className="metamour-panel">
          <div>
            <p className="eyebrow">Metamores</p>
            <h2>Nós sem perfil além de {selectedPerson.name.split(' ')[0]}</h2>
          </div>
          <MetamourTree metamours={selectedPerson.metamours ?? []} />
        </section>
      </article>
    </section>
  </>
);

const AgreementsPage = ({ people, editPerson }: { people: Person[]; editPerson: (person: Person) => void }) => (
  <>
    <PageHeader
      eyebrow="Cuidado"
      title="Acordos relacionais"
      copy="Os acordos descrevem como cada vínculo comigo funciona: ritmo, sexualidade, comunicação, limites e revisão."
    />
    <section className="panel">
      <div className="panel-title">
        <MessageCircleHeart size={20} />
        <h2>Cartas de cuidado</h2>
      </div>
      {people.map((person) => (
        <div className="agreement" key={person.name}>
          <Check size={18} />
          <div>
            <strong>{person.name} - {person.agreementType}</strong>
            <small>{person.connectionType} - {person.boundaries} - {person.health}</small>
            <MetamourSummary metamours={person.metamours ?? []} />
          </div>
          <button className="icon-button" onClick={() => editPerson(person)} type="button" aria-label={`Editar acordo de ${person.name}`}>
            <Pencil size={17} />
          </button>
        </div>
      ))}
    </section>
  </>
);

const queryExamples = [
  'MATCH (n)',
  'VALUES n.kind',
  'VALUES r.polyType',
  'MATCH (n) WHERE n.kind = "person"',
  'MATCH (n) WHERE n.kind = "metamour"',
  'MATCH (n) WHERE n.sign = "Aquário"',
  'MATCH (n) WHERE n.profileEligible = false',
  'MATCH ()-[r]->()',
  'MATCH ()-[r]->() WHERE r.kind = "poly"',
  'MATCH ()-[r]->() WHERE r.polyType = "trio"',
  'MATCH ()-[r]->() WHERE r.source = "Lia"',
  'MATCH ()-[r]->() WHERE r.connectionType = "cuidado"',
];

const relationDictionary = [
  { name: 'MATCH (n)', scope: 'todos os nós', query: 'MATCH (n)' },
  { name: 'MATCH ()-[r]->()', scope: 'todas as arestas', query: 'MATCH ()-[r]->()' },
  { name: 'VALUES n.attr', scope: 'valores possíveis de atributo de nó', query: 'VALUES n.kind' },
  { name: 'VALUES r.attr', scope: 'valores possíveis de atributo de aresta', query: 'VALUES r.polyType' },
  { name: 'n.kind', scope: 'atributo de nó', query: 'MATCH (n) WHERE n.kind = "person"' },
  { name: 'n.name', scope: 'atributo de nó', query: 'MATCH (n) WHERE n.name = "Lia"' },
  { name: 'n.sign', scope: 'atributo de nó', query: 'MATCH (n) WHERE n.sign = "Aquário"' },
  { name: 'n.profileEligible', scope: 'atributo de nó', query: 'MATCH (n) WHERE n.profileEligible = false' },
  { name: 'r.kind', scope: 'atributo de aresta', query: 'MATCH ()-[r]->() WHERE r.kind = "poly"' },
  { name: 'r.source', scope: 'atributo de aresta', query: 'MATCH ()-[r]->() WHERE r.source = "Lia"' },
  { name: 'r.target', scope: 'atributo de aresta', query: 'MATCH ()-[r]->() WHERE r.target = "Tami"' },
  { name: 'r.connectionType', scope: 'atributo de aresta', query: 'MATCH ()-[r]->() WHERE r.connectionType = "cuidado"' },
  { name: 'r.agreementType', scope: 'atributo de aresta', query: 'MATCH ()-[r]->() WHERE r.agreementType = "poliamor"' },
  { name: 'r.polyType', scope: 'atributo de aresta', query: 'MATCH ()-[r]->() WHERE r.polyType = "trio"' },
  { name: 'r.mutable', scope: 'atributo de aresta', query: 'MATCH ()-[r]->() WHERE r.mutable = true' },
];

const nodeQueryAttributes = ['kind', 'name', 'pronouns', 'age', 'sign', 'city', 'connectionType', 'agreementType', 'status', 'tags', 'profileEligible'];
const edgeQueryAttributes = ['kind', 'source', 'target', 'connectionType', 'agreementType', 'polyType', 'context', 'date', 'tone', 'mutable'];

const QueriesPage = ({ people }: { people: Person[] }) => {
  const [query, setQuery] = useState('MATCH ()-[r]->() WHERE r.kind = "poly"');
  const [submittedQuery, setSubmittedQuery] = useState('MATCH ()-[r]->() WHERE r.kind = "poly"');
  const results = runGraphQuery(people, submittedQuery);
  const showDictionary = () => {
    setQuery('SHOW SCHEMA');
    setSubmittedQuery('SHOW SCHEMA');
  };

  return (
    <>
      <PageHeader
        eyebrow="Estudo de grafo"
        title="Consultas"
        copy="Explore sua constelação afetiva como um grafo: pessoas viram nós, vínculos viram arestas, e cada acordo deixa uma pista pesquisável."
      />
      <section className="query-shell">
        <div className="query-editor">
          <div className="graph-study-card">
            <strong>Grafo do Constela</strong>
            <p>
              Neste estudo, cada pessoa é um nó: você, seus vínculos diretos e os metamores. Metamores também são pessoas, mas não são elegíveis a perfil completo enquanto forem apenas vínculos de vínculos.
              Cada relação é uma aresta tipada. Arestas podem aparecer, mudar ou sumir conforme acordos, dates e polivínculos mudam.
            </p>
            <div className="graph-legend-mini">
              <span>nó = pessoa</span>
              <span>aresta = relação</span>
              <span>metamor = pessoa sem perfil</span>
            </div>
          </div>
          <div className="query-help">
            <strong>Como funciona</strong>
            <p>
              A sintaxe é inspirada em Cypher, a linguagem de consulta usada pelo Neo4j para bancos de dados de grafos. Aqui usamos um subconjunto simplificado: `MATCH (n)` lista nós, `MATCH ()-[r]-&gt;()` lista arestas.
              Para filtrar, use `WHERE n.attr = "valor"` ou `WHERE r.attr = "valor"`. Consultas fora desse subconjunto retornam vazio.
              Para descobrir domínios de atributos, use `VALUES n.attr` ou `VALUES r.attr`.
            </p>
            <div className="attribute-groups" aria-label="Atributos disponíveis para consulta">
              <div>
                <strong>Atributos de nó</strong>
                <div>{nodeQueryAttributes.map((attribute) => <code key={attribute}>{attribute}</code>)}</div>
              </div>
              <div>
                <strong>Atributos de aresta</strong>
                <div>{edgeQueryAttributes.map((attribute) => <code key={attribute}>{attribute}</code>)}</div>
              </div>
            </div>
          </div>
          <label className="field">
            Consulta
            <textarea value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
          <div className="query-actions">
            <button className="primary query-submit" onClick={() => setSubmittedQuery(query)} type="button"><Search size={18} /> Buscar</button>
            <button className="ghost-button" onClick={showDictionary} type="button">Mostrar schema</button>
          </div>
          <div className="query-examples">
            {queryExamples.map((example) => (
              <button key={example} onClick={() => { setQuery(example); setSubmittedQuery(example); }} type="button">{example}</button>
            ))}
          </div>
        </div>
        <div className="query-results">
          <div>
            <p className="eyebrow">{results.length} resultado{results.length === 1 ? '' : 's'}</p>
            <h2>Arestas e nós encontrados</h2>
          </div>
          <QueryGraphPreview results={results} />
          {results.length ? (
            results.map((result) => (
              <article className="query-result" key={result.id}>
                <span>{result.kind}</span>
                <strong>{result.title}</strong>
                <p>{result.description}</p>
                {result.attributes && <small>{formatAttributes(result.attributes)}</small>}
              </article>
            ))
          ) : (
            <div className="empty-state">Nenhum resultado para esta consulta.</div>
          )}
        </div>
      </section>
    </>
  );
};

const QueryGraphPreview = ({ results }: { results: QueryResult[] }) => {
  const width = 1080;
  const height = 600;
  const graph = useMemo(() => createQueryPreviewGraph(results, width, height), [results]);
  const edgeTypes = Array.from(new Map(graph.links.filter((link) => link.kind !== 'date').map((link) => [normalizeName(link.label), link.label])).values());
  const nodeKinds = Array.from(new Map(graph.nodes.map((node) => [node.kind, node.kind])).values());

  if (!graph.nodes.length) return null;

  return (
    <section className="query-graph-preview" aria-label="Prévia gráfica da consulta">
      <div>
        <p className="eyebrow">Subgrafo</p>
        <h3>Renderização do retorno</h3>
      </div>
      {(edgeTypes.length > 0 || nodeKinds.length > 0) && (
        <div className="query-graph-legend" aria-label="Legenda do subgrafo">
          {nodeKinds.map((kind) => (
            <span className={`node-${kind}`} key={kind}>
              <i aria-hidden="true" />
              {previewKindLabel(kind)}
            </span>
          ))}
          {edgeTypes.map((type) => (
            <span className={queryEdgeClass(type)} key={type}>
              <i aria-hidden="true" />
              {type}
            </span>
          ))}
        </div>
      )}
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Subgrafo retornado pela consulta">
        {graph.links.map((link) => {
          const source = typeof link.source === 'string' ? graph.nodes.find((node) => node.id === link.source) : link.source;
          const target = typeof link.target === 'string' ? graph.nodes.find((node) => node.id === link.target) : link.target;
          if (!source || !target) return null;
          const sx = previewNodeX(source, width);
          const sy = previewNodeY(source, height);
          const tx = previewNodeX(target, width);
          const ty = previewNodeY(target, height);
          return (
            <g className={`query-preview-link ${link.kind} ${queryEdgeClass(link.label)}`} key={link.id}>
              <line x1={sx} x2={tx} y1={sy} y2={ty} />
              <title>{`${source.label} -> ${target.label}: ${link.label}`}</title>
            </g>
          );
        })}
        {graph.nodes.map((node) => {
          const x = previewNodeX(node, width);
          const y = previewNodeY(node, height);
          const labelLines = splitNodeLabel(node.label);
          return (
            <g className={`query-preview-node ${node.kind}`} key={node.id}>
              <circle cx={x} cy={y} r={node.radius} />
              <text x={x} y={y - (labelLines.length - 1) * 6}>
                {labelLines.map((line, index) => <tspan key={line} x={x} dy={index === 0 ? 0 : 13}>{line}</tspan>)}
              </text>
              <title>{`${node.label} (${node.kind})`}</title>
            </g>
          );
        })}
      </svg>
    </section>
  );
};

const PageHeader = ({ eyebrow, title, copy }: { eyebrow: string; title: string; copy: string }) => (
  <header className="page-header">
    <div>
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
    </div>
    <p>{copy}</p>
  </header>
);

const Input = ({
  label,
  value,
  onChange,
  type = 'text',
  help,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  help?: string;
}) => (
  <label className="field">
    {label}
    <input type={type} value={value} onChange={(event) => onChange(event.target.value)} />
    {help && <span className="field-help">{help}</span>}
  </label>
);

const Select = ({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) => (
  <label className="field">
    {label}
    <select value={value} onChange={(event) => onChange(event.target.value)}>
      {options.map((option) => <option key={option} value={option}>{option}</option>)}
    </select>
  </label>
);

const Detail = ({ label, value }: { label: string; value: string }) => (
  <div className="detail">
    <span>{label}</span>
    <strong>{value}</strong>
  </div>
);

const MetamourSummary = ({ metamours }: { metamours: Metamour[] }) => (
  <div className="metamour-summary">
    {metamours.length ? `${metamours.length} metamore${metamours.length > 1 ? 's' : ''}: ${metamours.map((metamour) => metamour.name).join(', ')}` : 'sem metamores registrados'}
  </div>
);

const PolyLinkSummary = ({ links }: { links: PolyLink[] }) => (
  <div className="metamour-summary">
    {links.length ? `${links.length} polivínculo${links.length > 1 ? 's' : ''}: ${links.map((link) => link.targetName).join(', ')}` : 'sem polivínculos'}
  </div>
);

const MetamourTree = ({ metamours }: { metamours: Metamour[] }) => {
  if (!metamours.length) {
    return <div className="empty-state">Sem nós de metamor registrados para este vínculo.</div>;
  }

  return (
    <div className="metamour-tree">
      {metamours.map((metamour) => <MetamourBranch key={metamour.id} metamour={metamour} />)}
    </div>
  );
};

const MetamourBranch = ({ metamour }: { metamour: Metamour }) => (
  <article className="metamour-card">
    <div>
      <strong>{metamour.name}</strong>
      <span>{metamour.connectionType ?? 'metamore'}</span>
    </div>
    <p>{metamour.context}</p>
    {Boolean(metamour.metamours?.length) && (
      <div className="metamour-children">
        {metamour.metamours?.map((child) => <MetamourBranch key={child.id} metamour={child} />)}
      </div>
    )}
  </article>
);

const personFromForm = (form: PersonForm, id: number): Person => ({
  id,
  name: form.name.trim() || 'Novo vínculo',
  pronouns: form.pronouns.trim() || 'pronomes a combinar',
  age: Number(form.age) || 25,
  photo: `https://api.dicebear.com/10.x/thumbs/svg?seed=${encodeURIComponent(form.name || 'constela')}`,
  profession: form.profession.trim() || 'profissão em aberto',
  music: form.music.trim() || 'playlist a descobrir',
  sign: form.sign.trim() || 'signo a descobrir',
  city: form.city.trim() || 'cidade a combinar',
  relationshipStyle: form.relationshipStyle.trim() || form.agreementType,
  connection: form.connection.trim() || 'conexão inicial',
  connectionType: form.connectionType,
  agreementType: form.agreementType,
  consent: form.consent.trim() || 'check-in antes de avançar',
  needs: 'escuta, presença e clareza',
  boundaries: form.boundaries.trim() || 'limites em conversa',
  health: form.health.trim() || 'cuidado sexual a alinhar',
  communication: form.communication.trim() || 'canal preferido a combinar',
  notes: form.notes.trim(),
  status: 'curioso',
  tags: form.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
  metamours: parseMetamours(form.metamours),
  polyLinks: parsePolyLinks(form.polyLinks),
  dates: [],
});

const formFromPerson = (person: Person): PersonForm => ({
  name: person.name,
  pronouns: person.pronouns,
  age: person.age.toString(),
  profession: person.profession,
  music: person.music,
  sign: person.sign,
  city: person.city,
  relationshipStyle: person.relationshipStyle,
  connection: person.connection,
  connectionType: person.connectionType,
  agreementType: person.agreementType,
  consent: person.consent,
  boundaries: person.boundaries,
  health: person.health,
  communication: person.communication,
  notes: person.notes,
  tags: person.tags.join(', '),
  metamours: formatMetamoursForForm(person.metamours ?? []),
  polyLinks: (person.polyLinks ?? []).map((link) => `${link.targetName} | ${link.polyType ?? inferPolyLinkType(link)} | ${link.connectionType} | ${link.context}`).join('; '),
});

const agreementClass = (agreement: AgreementType) =>
  `agreement-${agreement.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-')}`;

const formatDate = (value: string) =>
  new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' }).format(new Date(`${value}T12:00:00`));

const deriveNextDate = (dates: DateEntry[]) =>
  dates.slice().sort((a, b) => a.date.localeCompare(b.date))[0]?.date;

const parseMetamours = (value: string): Metamour[] =>
  value
    .split(';')
    .map((item, index) => {
      const levels = item.split('>').map((part) => part.trim()).filter(Boolean);
      return parseMetamourChain(levels, index);
    })
    .filter((item): item is Metamour => Boolean(item));

const formatMetamoursForForm = (metamours: Metamour[]) =>
  metamours.map((metamour) => formatMetamourChain(metamour)).join('; ');

const parseMetamourChain = (levels: string[], index: number): Metamour | null => {
  const [current, ...children] = levels;
  if (!current) return null;
  const [name, type, context] = current.split('|').map((part) => part.trim());
  if (!name) return null;

  const child = parseMetamourChain(children, index + 100);
  return {
    id: Date.now() + index + levels.length,
    name,
    connectionType: parseConnectionType(type),
    context: context || type || 'contexto a combinar',
    metamours: child ? [child] : [],
  };
};

const formatMetamourChain = (metamour: Metamour): string => {
  const current = `${metamour.name} | ${metamour.connectionType ?? 'metamore'} | ${metamour.context}`;
  const child = metamour.metamours?.[0];
  return child ? `${current} > ${formatMetamourChain(child)}` : current;
};

const parsePolyLinks = (value: string): PolyLink[] =>
  value
    .split(';')
    .flatMap((item, index): PolyLink[] => {
      const [targetName, maybePolyType, maybeConnectionType, context] = item.split('|').map((part) => part.trim());
      if (!targetName) return [];

      const polyType = parsePolyLinkType(maybePolyType);
      const connectionType = parseConnectionType(maybeConnectionType);
      return [
        {
          id: Date.now() + index + 500,
          targetName,
          polyType,
          connectionType,
          context: context || maybeConnectionType || 'polivínculo registrado',
        },
      ];
    });

const formatPolyLinks = (links: PolyLink[]) =>
  links.length
    ? links.map((link) => `${link.targetName} (${link.polyType ?? inferPolyLinkType(link)} / ${link.connectionType}): ${link.context}`).join('; ')
    : 'sem polivínculos registrados';

type QueryResult = {
  id: string;
  kind: string;
  title: string;
  description: string;
  polyType?: PolyLinkType;
  attributes?: Record<string, string | number | boolean>;
};

const runGraphQuery = (people: Person[], rawQuery: string): QueryResult[] => {
  const records = graphRecords(people);
  const nodeRecords = records.filter((record) => record.kind === 'nó');
  const edgeRecords = records.filter((record) => record.kind === 'aresta');
  const parsed = parseCypherQuery(rawQuery);

  if (parsed?.type === 'schema') {
    return relationDictionary.map((item) => ({
      id: `dictionary-${item.name}`,
      kind: item.scope,
      title: item.name,
      description: `Exemplo: ${item.query}`,
    }));
  }

  if (!parsed) return [];

  if (parsed.type === 'values') {
    const collection = parsed.scope === 'node' ? nodeRecords : edgeRecords;
    return distinctAttributeValues(collection, parsed.attribute, parsed.scope);
  }

  const collection = parsed.scope === 'node' ? nodeRecords : edgeRecords;
  if (!parsed.attribute) return collection;

  return collection.filter((record) => attributeMatches(record.attributes ?? {}, parsed.attribute ?? '', parsed.value ?? ''));
};

const graphRecords = (people: Person[]): QueryResult[] => [
  {
    id: 'node-self',
    kind: 'nó',
    title: 'Eu',
    description: 'nó raiz da rede pessoal',
    attributes: { kind: 'self', name: 'Eu', profileEligible: false },
  },
  ...people.flatMap((person) => [
    {
      id: `node-person-${person.id}`,
      kind: 'nó',
      title: person.name,
      description: `${person.connectionType} / ${person.agreementType}`,
      attributes: {
        kind: 'person',
        name: person.name,
        pronouns: person.pronouns,
        age: person.age,
        sign: person.sign,
        city: person.city,
        connectionType: person.connectionType,
        agreementType: person.agreementType,
        status: person.status,
        tags: person.tags.join(', '),
        profileEligible: true,
      },
    },
    {
      id: `edge-direct-${person.id}`,
      kind: 'aresta',
      title: `Eu -> ${person.name}`,
      description: `${person.connectionType} / ${person.agreementType}. Aresta editável: vínculos podem entrar, mudar ou sair da rede.`,
      attributes: {
        kind: 'direct',
        source: 'Eu',
        target: person.name,
        connectionType: person.connectionType,
        agreementType: person.agreementType,
        mutable: true,
      },
    },
    ...flattenMetamourRecords(person.metamours ?? [], person.name, person.name, 1),
    ...(person.polyLinks ?? []).flatMap((link) => {
      const targetExists = people.some((target) => normalizeName(target.name) === normalizeName(link.targetName));
      if (!targetExists) return [];
      return [{
        id: `edge-poly-${person.id}-${link.id}`,
        kind: 'aresta',
        title: `${person.name} -> ${link.targetName}`,
        description: `${link.polyType ?? inferPolyLinkType(link)} / ${link.connectionType}: ${link.context}. Aresta relacional editável.`,
        polyType: link.polyType ?? inferPolyLinkType(link),
        attributes: {
          kind: 'poly',
          source: person.name,
          target: link.targetName,
          polyType: link.polyType ?? inferPolyLinkType(link),
          connectionType: link.connectionType,
          context: link.context,
          mutable: true,
        },
      }];
    }),
    ...person.dates.map((date) => ({
      id: `edge-date-${person.id}-${date.id}`,
      kind: 'aresta',
      title: `${person.name} -> ${date.title}`,
      description: `${formatDate(date.date)} (${date.tone}). Date é evento separado ligado ao vínculo.`,
      attributes: {
        kind: 'date',
        source: person.name,
        target: date.title,
        date: date.date,
        tone: date.tone,
        mutable: true,
      },
    })),
  ]),
];

const createQueryPreviewGraph = (results: QueryResult[], width: number, height: number): QueryPreviewGraph => {
  const nodeMap = new Map<string, QueryPreviewNode>();
  const links: QueryPreviewLink[] = [];

  const ensureNode = (name: string, kind = 'unknown') => {
    const normalized = normalizeName(name);
    const id = normalized || `node-${nodeMap.size}`;
    const existing = nodeMap.get(id);
    if (existing) return existing;
    const radius = kind === 'self' ? 42 : kind === 'metamour' ? 36 : kind === 'event' ? 34 : 40;
    const node: QueryPreviewNode = {
      id,
      label: name,
      kind,
      radius,
      x: width / 2 + Math.cos(nodeMap.size * 1.7) * 230,
      y: height / 2 + Math.sin(nodeMap.size * 1.7) * 150,
    };
    nodeMap.set(id, node);
    return node;
  };

  results.forEach((result) => {
    const attributes = result.attributes ?? {};
    if (result.kind === 'nó') {
      ensureNode(String(attributes.name ?? result.title), String(attributes.kind ?? 'person'));
      return;
    }

    if (result.kind === 'aresta' && attributes.source && attributes.target) {
      const source = ensureNode(String(attributes.source), sourceKindFromName(String(attributes.source)));
      const targetKind = attributes.kind === 'date' ? 'event' : attributes.kind === 'metamour' ? 'metamour' : sourceKindFromName(String(attributes.target));
      const target = ensureNode(String(attributes.target), targetKind);
      links.push({
        id: result.id,
        source,
        target,
        kind: String(attributes.kind ?? 'edge'),
        label: String(attributes.polyType ?? attributes.connectionType ?? attributes.kind ?? 'edge'),
      });
    }
  });

  const nodes = Array.from(nodeMap.values());
  if (!nodes.length) return { nodes, links };

  const simulation = forceSimulation(nodes)
    .force('link', forceLink<QueryPreviewNode, QueryPreviewLink>(links).id((node) => node.id).distance((link) => (link.kind === 'poly' ? 180 : 150)).strength(0.22))
    .force('charge', forceManyBody<QueryPreviewNode>().strength(-560))
    .force('collide', forceCollide<QueryPreviewNode>().radius((node) => node.radius + 60).strength(0.96))
    .force('center', forceCenter(width / 2, height / 2))
    .force('x', forceX<QueryPreviewNode>(width / 2).strength(0.025))
    .force('y', forceY<QueryPreviewNode>(height / 2).strength(0.03))
    .stop();

  for (let index = 0; index < 280; index += 1) simulation.tick();

  nodes.forEach((node) => {
    node.x = clamp(node.x ?? width / 2, node.radius + 24, width - node.radius - 24);
    node.y = clamp(node.y ?? height / 2, node.radius + 32, height - node.radius - 32);
  });

  return { nodes, links };
};

const sourceKindFromName = (name: string) => (normalizeName(name) === 'eu' ? 'self' : 'person');

const previewKindLabel = (kind: string) => {
  if (kind === 'event') return 'date/evento';
  if (kind === 'self') return 'eu';
  if (kind === 'metamour') return 'metamor';
  if (kind === 'person') return 'pessoa';
  return kind;
};

const splitNodeLabel = (label: string) => {
  const parts = label.split(' ').filter(Boolean);
  if (parts.length === 1) return [parts[0].slice(0, 11)];
  return [parts[0].slice(0, 10), parts.slice(1).join(' ').slice(0, 10)];
};

const queryEdgeClass = (label: string) => `edge-${normalizeName(label).replace(/\s+/g, '-')}`;

const previewNodeX = (node: QueryPreviewNode, width: number) => clamp(node.x ?? width / 2, node.radius + 20, width - node.radius - 20);

const previewNodeY = (node: QueryPreviewNode, height: number) => clamp(node.y ?? height / 2, node.radius + 26, height - node.radius - 26);

const flattenMetamourRecords = (metamours: Metamour[], origin: string, parent: string, depth: number): QueryResult[] =>
  metamours.flatMap((metamour) => [
    {
      id: `node-metamour-${origin}-${metamour.id}`,
      kind: 'nó',
      title: metamour.name,
      description: `Pessoa conectada a ${parent}; sem perfil completo enquanto for vínculo de vínculo.`,
      attributes: {
        kind: 'metamour',
        name: metamour.name,
        origin,
        parent,
        depth,
        connectionType: metamour.connectionType ?? 'metamore',
        context: metamour.context,
        profileEligible: false,
      },
    },
    {
      id: `edge-metamour-${parent}-${metamour.id}`,
      kind: 'aresta',
      title: `${parent} -> ${metamour.name}`,
      description: `${metamour.connectionType ?? 'metamore'}: ${metamour.context}. Aresta externa sem perfil próprio.`,
      attributes: {
        kind: 'metamour',
        source: parent,
        target: metamour.name,
        origin,
        depth,
        connectionType: metamour.connectionType ?? 'metamore',
        context: metamour.context,
        mutable: true,
      },
    },
    ...flattenMetamourRecords(metamour.metamours ?? [], origin, metamour.name, depth + 1),
  ]);

const parseCypherQuery = (rawQuery: string): { type: 'schema' } | { type: 'values'; scope: 'node' | 'edge'; attribute: string } | { type: 'match'; scope: 'node' | 'edge'; attribute?: string; value?: string } | null => {
  const query = rawQuery.trim().replace(/\s+/g, ' ');
  if (/^SHOW\s+(SCHEMA|TYPES|DICTIONARY)$/i.test(query)) return { type: 'schema' };

  const valuesMatch = query.match(/^VALUES\s+([nr])\.([A-Za-z][\w]*)$/i);
  if (valuesMatch) {
    return {
      type: 'values',
      scope: valuesMatch[1].toLowerCase() === 'n' ? 'node' : 'edge',
      attribute: valuesMatch[2],
    };
  }

  const nodeMatch = query.match(/^MATCH\s*\(\s*n\s*\)\s*(?:WHERE\s+n\.([A-Za-z][\w]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s]+)))?\s*(?:RETURN\s+n)?$/i);
  if (nodeMatch) {
    return {
      type: 'match',
      scope: 'node',
      attribute: nodeMatch[1],
      value: parseCypherValue(nodeMatch[2] ?? nodeMatch[3] ?? nodeMatch[4]),
    };
  }

  const edgeMatch = query.match(/^MATCH\s*\(\s*\w*\s*\)\s*-\[\s*r\s*\]->\s*\(\s*\w*\s*\)\s*(?:WHERE\s+r\.([A-Za-z][\w]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s]+)))?\s*(?:RETURN\s+r)?$/i);
  if (edgeMatch) {
    return {
      type: 'match',
      scope: 'edge',
      attribute: edgeMatch[1],
      value: parseCypherValue(edgeMatch[2] ?? edgeMatch[3] ?? edgeMatch[4]),
    };
  }

  return null;
};

const parseCypherValue = (value?: string) => value?.trim();

const distinctAttributeValues = (records: QueryResult[], attribute: string, scope: 'node' | 'edge'): QueryResult[] => {
  const values = new Map<string, string | number | boolean>();
  records.forEach((record) => {
    const attributes = record.attributes ?? {};
    const key = Object.keys(attributes).find((item) => item.toLowerCase() === attribute.toLowerCase());
    if (!key) return;
    const value = attributes[key];
    values.set(normalizeName(String(value)), value);
  });

  return Array.from(values.values()).map((value) => ({
    id: `values-${scope}-${attribute}-${String(value)}`,
    kind: 'valor',
    title: `${scope === 'node' ? 'n' : 'r'}.${attribute} = ${String(value)}`,
    description: `Valor possível encontrado para ${scope === 'node' ? 'nó' : 'aresta'}.`,
    attributes: { scope, attribute, value },
  }));
};

const attributeMatches = (attributes: Record<string, string | number | boolean>, attribute: string, value: string) => {
  const key = Object.keys(attributes).find((item) => item.toLowerCase() === attribute.toLowerCase()) ?? attribute;
  const actual = attributes[key];
  if (actual === undefined) return false;
  const normalizedActual = normalizeName(String(actual));
  const normalizedValue = normalizeName(value);
  if (['name', 'source', 'target'].includes(key)) {
    return normalizedActual === normalizedValue || normalizedActual.split(' ')[0] === normalizedValue;
  }
  return normalizedActual === normalizedValue;
};

const formatAttributes = (attributes: Record<string, string | number | boolean>) =>
  Object.entries(attributes).map(([key, value]) => `${key}: ${value}`).join(' | ');

const parseConnectionType = (value?: string): ConnectionType =>
  connectionTypes.includes(value as ConnectionType) ? (value as ConnectionType) : 'metamore';

const parsePolyLinkType = (value?: string): PolyLinkType =>
  polyLinkTypes.includes(value as PolyLinkType) ? (value as PolyLinkType) : 'polivínculo';

const inferPolyLinkType = (link: PolyLink): PolyLinkType => {
  const context = normalizeName(link.context);
  if (context.includes('trio')) return 'trio';
  if (context.includes('quarteto')) return 'quarteto';
  if (context.includes('amor')) return 'amor entre vínculos';
  if (context.includes('cuidado') || context.includes('apoio')) return 'rede de cuidado';
  if (context.includes('paralela')) return 'conexão paralela';
  return 'polivínculo';
};

const createForceGraph = (
  people: Person[],
  selectedId: number,
  width: number,
  height: number,
): PositionedGraph => {
  const centerX = width / 2;
  const centerY = height / 2;
  const nodes: GraphNode[] = [
    {
      id: 'self',
      label: 'Eu',
      kind: 'self',
      radius: 36,
      x: centerX,
      y: centerY,
      fx: centerX,
      fy: centerY,
    },
  ];
  const links: GraphLink[] = [];
  const personByName = new Map(people.map((person) => [normalizeName(person.name), person]));

  people.forEach((person, index) => {
    const angle = (index / Math.max(people.length, 1)) * Math.PI * 2 - Math.PI / 2;
    nodes.push({
      id: `person-${person.id}`,
      label: person.name.split(' ')[0],
      kind: 'person',
      radius: person.id === selectedId ? 38 : 34,
      person,
      photo: person.photo,
      x: centerX + Math.cos(angle) * 290,
      y: centerY + Math.sin(angle) * 210,
    });
    links.push({
      id: `direct-${person.id}`,
      source: 'self',
      target: `person-${person.id}`,
      kind: 'direct',
      label: person.connectionType,
      className: `agreement-edge ${agreementClass(person.agreementType)}`,
    });
    // Only append/metamour nodes for the currently selected person so metamours
    // remain hidden until the user explicitly selects/clicks that person.
    if (person.id === selectedId) {
      appendMetamourGraph(nodes, links, person.metamours ?? [], `person-${person.id}`, person.id, 1);
    }
  });

  const polyLinks = people.flatMap((person) =>
    (person.polyLinks ?? []).flatMap((link) => {
      const target = personByName.get(normalizeName(link.targetName));
      if (!target || target.id === person.id) return [];
      const pair = [person.id, target.id].sort((a, b) => a - b).join('-');
      const polyType = link.polyType ?? inferPolyLinkType(link);
      return [{
        id: `poly-${pair}-${polyType}-${link.connectionType}`,
        source: `person-${person.id}`,
        target: `person-${target.id}`,
        kind: 'poly' as const,
        label: polyType,
        className: `poly-link ${polyClass(polyType)}`,
      }];
    }),
  );
  Array.from(new Map(polyLinks.map((link) => [link.id, link])).values()).forEach((link) => links.push(link));

  const simulation = forceSimulation(nodes)
    .force('link', forceLink<GraphNode, GraphLink>(links).id((node) => node.id).distance((link) => {
      if (link.kind === 'direct') return 205;
      if (link.kind === 'metamour') return 105;
      return 175;
    }).strength((link) => (link.kind === 'poly' ? 0.32 : 0.22)))
    .force('charge', forceManyBody<GraphNode>().strength((node) => (node.kind === 'self' ? -720 : node.kind === 'metamour' ? -145 : -360)))
    .force('collide', forceCollide<GraphNode>().radius((node) => node.radius + (node.kind === 'metamour' ? 30 : 42)).strength(0.9))
    .force('center', forceCenter(centerX, centerY))
    .force('x', forceX<GraphNode>(centerX).strength((node) => (node.kind === 'self' ? 1 : 0.025)))
    .force('y', forceY<GraphNode>(centerY).strength((node) => (node.kind === 'self' ? 1 : 0.025)))
    .stop();

  for (let index = 0; index < 260; index += 1) simulation.tick();

  nodes.forEach((node) => {
    node.x = clamp(node.x ?? centerX, node.radius + 34, width - node.radius - 34);
    node.y = clamp(node.y ?? centerY, node.radius + 42, height - node.radius - 42);
  });

  return { nodes, links };
};

const appendMetamourGraph = (
  nodes: GraphNode[],
  links: GraphLink[],
  metamours: Metamour[],
  originId: string,
  originSeed: number,
  depth: number,
) => {
  metamours.forEach((metamour, index) => {
    const id = `metamour-${originSeed}-${depth}-${metamour.id}`;
    nodes.push({
      id,
      label: metamour.name,
      kind: 'metamour',
      radius: Math.max(15, 23 - depth * 3),
      depth,
      connectionType: metamour.connectionType,
    });
    links.push({
      id: `metamour-link-${originSeed}-${depth}-${metamour.id}-${index}`,
      source: originId,
      target: id,
      kind: 'metamour',
      label: metamour.connectionType ?? 'metamore',
      className: `metamour-node depth-${depth}`,
    });
    appendMetamourGraph(nodes, links, metamour.metamours ?? [], id, metamour.id, depth + 1);
  });
};

const nodeX = (node: GraphNode, width: number) => clamp(node.x ?? width / 2, node.radius + 20, width - node.radius - 20);

const nodeY = (node: GraphNode, height: number) => clamp(node.y ?? height / 2, node.radius + 26, height - node.radius - 26);

const graphNodeDisplayName = (node: GraphNode) => node.person?.name ?? node.label;

const polyClass = (polyType: PolyLinkType) => `poly-${normalizeName(polyType).replace(/\s+/g, '-')}`;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const normalizeName = (value: string) =>
  value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();

const loadPeople = () => {
  try {
    const stored = localStorage.getItem(storageKey);
    if (!stored) return starterPeople;
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? (parsed as Person[]) : starterPeople;
  } catch {
    return starterPeople;
  }
};

// Interactive edge renderer for the Policulo graph.
const EdgeElement = ({
  link,
  sx,
  sy,
  tx,
  ty,
  midX,
  midY,
  safeId,
  sourceLabel,
  targetLabel,
  isActive,
  onSelect,
}: {
  link: GraphLink;
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  midX: number;
  midY: number;
  safeId: string;
  sourceLabel?: string;
  targetLabel?: string;
  isActive: boolean;
  onSelect: () => void;
}) => {
  const handleKeyDown = (event: KeyboardEvent<SVGGElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect();
    }
  };

  return (
    <g
      className={`graph-link ${link.className}${isActive ? ' active' : ''}`}
      onClick={onSelect}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-label={`Selecionar aresta ${sourceLabel ?? ''} para ${targetLabel ?? ''}: ${link.label}`}
    >
      {link.kind === 'poly'
        ? <path className="edge-hit-area" d={`M ${sx} ${sy} Q ${midX} ${midY} ${tx} ${ty}`} />
        : <line className="edge-hit-area" x1={sx} x2={tx} y1={sy} y2={ty} />}
      {link.kind === 'poly' ? <path id={safeId} d={`M ${sx} ${sy} Q ${midX} ${midY} ${tx} ${ty}`} /> : <line x1={sx} x2={tx} y1={sy} y2={ty} />}
      <title>{`${sourceLabel ?? ''} -> ${targetLabel ?? ''}: ${link.label}`}</title>
    </g>
  );
};
