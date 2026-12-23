import { Setting, Sponsor, Host, Program, NewsItem } from '@/lib/types';

export const MOCK_SETTINGS: Setting = {
  id: '1',
  streamUrl: 'https://stm14.xcast.com.br:11104/;',
  instagramUrl: 'https://www.instagram.com/turismofm',
  contactEmail: 'contato@turismofm.com.br',
};

export const MOCK_SPONSORS: Sponsor[] = [
  {
    id: '1',
    name: 'Restaurante Gostinho da Roça',
    logo: '/images/patrocinadores/gostinho-da-roca.jpg',
    website: null
  },
  {
    id: '2',
    name: 'Anuncie na Turismo FM',
    logo: '/images/placeholders/sponsor-placeholder.svg',
    website: null
  }
];

export const MOCK_HOSTS: Host[] = [
  {
    id: '1',
    name: 'Frank Cordão',
    bio: 'Comandando o Território Sertanejo, o espaço perfeito para os seus finais de tarde serem acompanhados da boa música caipira.',
    avatar: '/images/locutores/frank-cordao.jpg'
  },
  {
    id: '2',
    name: 'Gisele Duarte',
    bio: 'Apresentando o programa A Tarde é Nossa! com muita animação, interatividade e os melhores hits.',
    avatar: '/images/locutores/gisele-duarte.jpg'
  },
  {
    id: '3',
    name: 'Wellington Vilela',
    bio: 'No comando do Turismo Hits, conduzindo o melhor conteúdo e energia para todas as manhãs.',
    avatar: '/images/locutores/wellington-vilela.jpg'
  },
  {
    id: '5',
    name: 'Lair Mendonça',
    bio: 'À frente da Turismo FM, cuidando para que a rádio siga perto de quem ouve, todos os dias.',
    avatar: '/images/equipe/lair-mendonca.jpg',
    role: 'Diretor Geral',
    sortOrder: 1
  },
  {
    id: '6',
    name: 'Dony Ribeiro',
    bio: 'Responsável pela identidade artística da programação, para cada hora no ar ter a cara da Turismo FM.',
    avatar: '/images/equipe/dony-ribeiro.jpg',
    role: 'Diretor Artístico',
    sortOrder: 2
  }
];

export const MOCK_PROGRAMS: Program[] = [
  {
    id: '1',
    title: 'Canta Viola',
    dayOfWeek: 7, // Segunda a sexta (grade do site antigo)
    startTime: '05:00',
    endTime: '07:00',
    hostName: 'Turismo FM'
  },
  {
    id: '2',
    title: 'Turismo Hits',
    dayOfWeek: 7, // Segunda a sexta (grade do site antigo)
    startTime: '07:00',
    endTime: '11:00',
    hostName: 'Wellington Vilela'
  },
  {
    id: '3',
    title: 'A Tarde é Nossa!',
    dayOfWeek: 7, // Segunda a sexta (grade do site antigo)
    startTime: '13:00',
    endTime: '16:00',
    hostName: 'Gisele Duarte'
  },
  {
    id: '4',
    title: 'Território Sertanejo',
    dayOfWeek: 7, // Segunda a sexta (grade do site antigo)
    startTime: '16:00',
    endTime: '19:00',
    hostName: 'Frank Cordão'
  },
  {
    id: '5',
    title: 'A Voz do Brasil',
    dayOfWeek: 7, // Segunda a sexta (grade do site antigo)
    startTime: '19:00',
    endTime: '20:00',
    hostName: 'Turismo FM'
  },
  {
    id: '6',
    title: 'Love Songs',
    dayOfWeek: 7, // Segunda a sexta (grade do site antigo)
    startTime: '22:00',
    endTime: '00:00',
    hostName: 'Turismo FM'
  }
];

export const MOCK_NEWS: NewsItem[] = [
  {
    id: '1',
    title: 'Festival de Turismo de Inverno atrai milhares à cidade',
    slug: 'festival-turismo-inverno-1',
    description: 'O festival anual trouxe recorde de público...',
    image: '/images/news-placeholder.svg',
    source: 'G1 Turismo',
    category: 'REGIONAL',
    url: 'https://g1.globo.com',
    publishedAt: new Date(),
  },
  {
    id: '2',
    title: 'Novas rotas aéreas anunciadas para a região litorânea',
    slug: 'novas-rotas-aereas-2',
    description: 'A companhia aérea anunciou 3 novos voos semanais.',
    image: '/images/news-placeholder.svg',
    source: 'Agência Brasil',
    category: 'MUNDO',
    url: 'https://agenciabrasil.ebc.com.br',
    publishedAt: new Date(Date.now() - 86400000), // 1 day ago
  }
];
