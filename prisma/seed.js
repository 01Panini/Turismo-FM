const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  await prisma.setting.upsert({
    where: { id: 'default-settings' },
    update: {
      streamUrl: 'https://stm14.xcast.com.br:11104/;',
      instagramUrl: 'https://www.instagram.com/turismofm',
      contactEmail: 'contato@turismofm.com.br',
    },
    create: {
      id: 'default-settings',
      streamUrl: 'https://stm14.xcast.com.br:11104/;',
      instagramUrl: 'https://www.instagram.com/turismofm',
      contactEmail: 'contato@turismofm.com.br',
    },
  });

  const sponsors = [
    {
      id: 'sponsor-gostinho-da-roca',
      name: 'Restaurante Gostinho da Roça',
      logo: '/images/patrocinadores/gostinho-da-roca.jpg',
      website: null,
    },
    {
      id: 'sponsor-anuncie',
      name: 'Anuncie na Turismo FM',
      logo: '/images/placeholders/sponsor-placeholder.svg',
      website: null,
    },
  ];

  for (const sponsor of sponsors) {
    await prisma.sponsor.upsert({
      where: { id: sponsor.id },
      update: sponsor,
      create: sponsor,
    });
  }

  const hosts = [
    {
      id: 'host-frank-cordao',
      name: 'Frank Cordão',
      bio: 'Comandando o Território Sertanejo, o espaço perfeito para os seus finais de tarde serem acompanhados da boa música caipira.',
      avatar: '/images/locutores/frank-cordao.jpg',
    },
    {
      id: 'host-gisele-duarte',
      name: 'Gisele Duarte',
      bio: 'Apresentando o programa A Tarde é Nossa! com muita animação, interatividade e os melhores hits.',
      avatar: '/images/locutores/gisele-duarte.jpg',
    },
    {
      id: 'host-wellington-vilela',
      name: 'Wellington Vilela',
      bio: 'No comando do Turismo Hits, conduzindo o melhor conteúdo e energia para todas as manhãs.',
      avatar: '/images/locutores/wellington-vilela.jpg',
    },
    {
      id: 'host-ivosmar-santana',
      name: 'Ivosmar Santana',
      bio: 'Trazendo as raízes do Brasil pra você logo bem cedinho, através do programa Canta Viola.',
      avatar: '/images/placeholders/host-placeholder.svg',
    },
  ];

  for (const host of hosts) {
    await prisma.host.upsert({
      where: { id: host.id },
      update: host,
      create: host,
    });
  }

  const programs = [
    {
      id: 'program-canta-viola',
      title: 'Canta Viola',
      dayOfWeek: 7,
      startTime: '05:00',
      endTime: '07:00',
      hostName: 'Ivosmar Santana',
    },
    {
      id: 'program-turismo-hits',
      title: 'Turismo Hits',
      dayOfWeek: 7,
      startTime: '07:00',
      endTime: '11:00',
      hostName: 'Wellington Vilela',
    },
    {
      id: 'program-a-tarde-e-nossa',
      title: 'A Tarde é Nossa!',
      dayOfWeek: 7,
      startTime: '13:00',
      endTime: '16:00',
      hostName: 'Gisele Duarte',
    },
    {
      id: 'program-territorio-sertanejo',
      title: 'Território Sertanejo',
      dayOfWeek: 7,
      startTime: '16:00',
      endTime: '19:00',
      hostName: 'Frank Cordão',
    },
    {
      id: 'program-a-voz-do-brasil',
      title: 'A Voz do Brasil',
      dayOfWeek: 7,
      startTime: '19:00',
      endTime: '20:00',
      hostName: 'Turismo FM',
    },
    {
      id: 'program-love-songs',
      title: 'Love Songs',
      dayOfWeek: 7,
      startTime: '22:00',
      endTime: '00:00',
      hostName: 'Turismo FM',
    },
  ];

  for (const program of programs) {
    await prisma.program.upsert({
      where: { id: program.id },
      update: program,
      create: program,
    });
  }

  const news = [
    {
      id: 'news-festival-turismo-inverno',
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
      id: 'news-novas-rotas-aereas',
      title: 'Novas rotas aéreas anunciadas para a região litorânea',
      slug: 'novas-rotas-aereas-2',
      description: 'A companhia aérea anunciou 3 novos voos semanais.',
      image: '/images/news-placeholder.svg',
      source: 'Agência Brasil',
      category: 'MUNDO',
      url: 'https://agenciabrasil.ebc.com.br',
      publishedAt: new Date(Date.now() - 86400000),
    },
  ];

  for (const item of news) {
    await prisma.news.upsert({
      where: { slug: item.slug },
      update: item,
      create: item,
    });
  }

  console.log('Database seeded successfully.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
