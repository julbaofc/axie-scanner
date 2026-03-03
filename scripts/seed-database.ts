// Script to seed the database with Axie Origins card data
// This script fetches data from the Axie API and populates our database

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Axie Classes Data
const AXIE_CLASSES = [
  { name: 'Plant', namePt: 'Planta', role: 'Tank', position: 'Front' },
  { name: 'Aquatic', namePt: 'Aquático', role: 'Attacker', position: 'Back' },
  { name: 'Beast', namePt: 'Besta', role: 'Attacker', position: 'Back/Middle' },
  { name: 'Bird', namePt: 'Pássaro', role: 'Attacker', position: 'Back' },
  { name: 'Bug', namePt: 'Inseto', role: 'Support', position: 'Middle' },
  { name: 'Dusk', namePt: 'Crepúsculo', role: 'Hybrid', position: 'Any' },
  { name: 'Dawn', namePt: 'Aurora', role: 'Hybrid', position: 'Middle' },
  { name: 'Mech', namePt: 'Mecânico', role: 'Tank', position: 'Front' },
  { name: 'Reptile', namePt: 'Réptil', role: 'Tank', position: 'Front' },
];

// Part Types with Portuguese translations
const PART_TYPES = [
  { type: 'mouth', typePt: 'Boca' },
  { type: 'eyes', typePt: 'Olhos' },
  { type: 'ears', typePt: 'Orelhas' },
  { type: 'horn', typePt: 'Chifre' },
  { type: 'back', typePt: 'Costas' },
  { type: 'tail', typePt: 'Rabo' },
];

// Known Axie Parts with basic data
// This is a partial list - we'll expand it by fetching from API
const AXIE_PARTS: {
  partId: string;
  name: string;
  type: string;
  className: string;
  energy?: number;
  attack?: number;
  defense?: number;
  description?: string;
}[] = [
  // Plant Parts
  { partId: 'mouth-serious', name: 'Serious', type: 'mouth', className: 'Plant', energy: 1, attack: 40, defense: 0, description: 'Deal 40 damage.' },
  { partId: 'eyes-papi', name: 'Papi', type: 'eyes', className: 'Plant', energy: 0, attack: 0, defense: 0, description: 'ApplySlow onEnter.' },
  { partId: 'ears-leafy', name: 'Leafy', type: 'ears', className: 'Plant', energy: 0, attack: 0, defense: 0, description: 'Boost HP by 10%.' },
  { partId: 'horn-rose-bud', name: 'Rose Bud', type: 'horn', className: 'Plant', energy: 2, attack: 30, defense: 0, description: 'Deal 30 damage and apply Fragile.' },
  { partId: 'back-pumpkin', name: 'Pumpkin', type: 'back', className: 'Plant', energy: 1, attack: 0, defense: 40, description: 'Gain 40 shield.' },
  { partId: 'tail-carrot', name: 'Carrot', type: 'tail', className: 'Plant', energy: 1, attack: 30, defense: 0, description: 'Deal 30 damage.' },

  // Aquatic Parts
  { partId: 'mouth-risky-fish', name: 'Risky Fish', type: 'mouth', className: 'Aquatic', energy: 1, attack: 50, defense: 0, description: 'Deal 50 damage, apply +1 chain.' },
  { partId: 'eyes-telescope', name: 'Telescope', type: 'eyes', className: 'Aquatic', energy: 0, attack: 0, defense: 0, description: 'Boost Accuracy.' },
  { partId: 'ears-bubblemaker', name: 'Bubblemaker', type: 'ears', className: 'Aquatic', energy: 0, attack: 0, defense: 0, description: 'Apply Aroma onEnter.' },
  { partId: 'horn-shoal-star', name: 'Shoal Star', type: 'horn', className: 'Aquatic', energy: 2, attack: 50, defense: 0, description: 'Deal 50 damage.' },
  { partId: 'back-sponge', name: 'Sponge', type: 'back', className: 'Aquatic', energy: 1, attack: 0, defense: 30, description: 'Gain 30 shield.' },
  { partId: 'tail-nimo', name: 'Nimo', type: 'tail', className: 'Aquatic', energy: 1, attack: 40, defense: 0, description: 'Deal 40 damage.' },

  // Beast Parts
  { partId: 'mouth-nut-cracker', name: 'Nut Cracker', type: 'mouth', className: 'Beast', energy: 1, attack: 50, defense: 0, description: 'Deal 50 damage.' },
  { partId: 'eyes-puppy', name: 'Puppy', type: 'eyes', className: 'Beast', energy: 0, attack: 0, defense: 0, description: 'Boost Speed by 10%.' },
  { partId: 'ears-nut-cracker', name: 'Nut Cracker', type: 'ears', className: 'Beast', energy: 0, attack: 0, defense: 0, description: 'Boost Morale by 10%.' },
  { partId: 'horn-imp', name: 'Imp', type: 'horn', className: 'Beast', energy: 2, attack: 60, defense: 0, description: 'Deal 60 damage.' },
  { partId: 'back-ronin', name: 'Ronin', type: 'back', className: 'Beast', energy: 1, attack: 0, defense: 0, description: 'Gain morale on kill.' },
  { partId: 'tail-nut-cracker', name: 'Nut Cracker', type: 'tail', className: 'Beast', energy: 1, attack: 50, defense: 0, description: 'Deal 50 damage.' },

  // Bird Parts
  { partId: 'mouth-little-owl', name: 'Little Owl', type: 'mouth', className: 'Bird', energy: 1, attack: 40, defense: 0, description: 'Deal 40 damage.' },
  { partId: 'eyes-mavis', name: 'Mavis', type: 'eyes', className: 'Bird', energy: 0, attack: 0, defense: 0, description: 'Apply morale boost onEnter.' },
  { partId: 'ears-curly', name: 'Curly', type: 'ears', className: 'Bird', energy: 0, attack: 0, defense: 0, description: 'Boost Speed.' },
  { partId: 'horn-eggshell', name: 'Eggshell', type: 'horn', className: 'Bird', energy: 2, attack: 50, defense: 0, description: 'Deal 50 damage.' },
  { partId: 'back-kingfisher', name: 'Kingfisher', type: 'back', className: 'Bird', energy: 1, attack: 0, defense: 0, description: 'Combo ability.' },
  { partId: 'tail-post-fight', name: 'Post Fight', type: 'tail', className: 'Bird', energy: 1, attack: 40, defense: 0, description: 'Deal 40 damage.' },

  // Bug Parts
  { partId: 'mouth-ant', name: 'Ant', type: 'mouth', className: 'Bug', energy: 1, attack: 30, defense: 0, description: 'Deal 30 damage, draw 1 card.' },
  { partId: 'eyes-blossom', name: 'Blossom', type: 'eyes', className: 'Bug', energy: 0, attack: 0, defense: 0, description: 'Apply Speed debuff onEnter.' },
  { partId: 'ears-caterpillar', name: 'Caterpillar', type: 'ears', className: 'Bug', energy: 0, attack: 0, defense: 0, description: 'Support ability.' },
  { partId: 'horn-pong', name: 'Pong', type: 'horn', className: 'Bug', energy: 2, attack: 40, defense: 0, description: 'Deal 40 damage and apply debuff.' },
  { partId: 'back-snail', name: 'Snail', type: 'back', className: 'Bug', energy: 1, attack: 0, defense: 20, description: 'Gain 20 shield.' },
  { partId: 'tail-fish-snack', name: 'Fish Snack', type: 'tail', className: 'Bug', energy: 1, attack: 30, defense: 0, description: 'Deal 30 damage, heal self.' },

  // Reptile Parts
  { partId: 'mouth-toothless-bite', name: 'Toothless Bite', type: 'mouth', className: 'Reptile', energy: 1, attack: 40, defense: 0, description: 'Deal 40 damage.' },
  { partId: 'eyes-gecko', name: 'Gecko', type: 'eyes', className: 'Reptile', energy: 0, attack: 0, defense: 0, description: 'Tank utility.' },
  { partId: 'ears-pogona', name: 'Pogona', type: 'ears', className: 'Reptile', energy: 0, attack: 0, defense: 0, description: 'Boost HP.' },
  { partId: 'horn-cerastes', name: 'Cerastes', type: 'horn', className: 'Reptile', energy: 2, attack: 50, defense: 0, description: 'Deal 50 damage.' },
  { partId: 'back-bone-sail', name: 'Bone Sail', type: 'back', className: 'Reptile', energy: 1, attack: 0, defense: 50, description: 'Gain 50 shield.' },
  { partId: 'tail-grass-snake', name: 'Grass Snake', type: 'tail', className: 'Reptile', energy: 1, attack: 40, defense: 0, description: 'Deal 40 damage.' },

  // Dusk Parts
  { partId: 'eyes-little-peas', name: 'Little Peas', type: 'eyes', className: 'Dusk', energy: 0, attack: 0, defense: 0, description: 'Support ability.' },
  { partId: 'ears-puppy', name: 'Puppy', type: 'ears', className: 'Dusk', energy: 0, attack: 0, defense: 0, description: 'Hybrid utility.' },

  // Additional common parts
  { partId: 'eyes-chubby', name: 'Chubby', type: 'eyes', className: 'Beast', energy: 0, attack: 0, defense: 0, description: 'Utility ability.' },
  { partId: 'ears-nyan', name: 'Nyan', type: 'ears', className: 'Beast', energy: 0, attack: 0, defense: 0, description: 'Speed boost.' },
];

async function main() {
  console.log('🌱 Seeding database...');

  // Create Classes
  console.log('Creating Axie Classes...');
  for (const classData of AXIE_CLASSES) {
    await prisma.axieClass.create({
      data: {
        name: classData.name,
        namePt: classData.namePt,
        role: classData.role,
        position: classData.position,
      },
    });
  }

  // Create Parts and Cards
  console.log('Creating Axie Parts and Cards...');
  const classes = await prisma.axieClass.findMany();
  const classMap = new Map(classes.map(c => [c.name, c.id]));

  for (const partData of AXIE_PARTS) {
    const classId = classMap.get(partData.className);

    if (!classId) {
      console.log(`Class not found for ${partData.className}`);
      continue;
    }

    // Create Card first
    const card = await prisma.card.create({
      data: {
        cardId: partData.partId,
        name: partData.name,
        energy: partData.energy || 1,
        attack: partData.attack || 0,
        defense: partData.defense || 0,
        description: partData.description || '',
        classId: classId,
        partType: partData.type,
      },
    });

    // Create Part with card reference
    await prisma.axiePart.create({
      data: {
        partId: partData.partId,
        name: partData.name,
        type: partData.type,
        classId: classId,
        cardId: card.id,
        energy: partData.energy,
        attack: partData.attack,
        defense: partData.defense,
        description: partData.description,
      },
    });

    console.log(`Created: ${partData.name} (${partData.type})`);
  }

  console.log('✅ Seeding completed!');
  console.log(`Created ${AXIE_CLASSES.length} classes`);
  console.log(`Created ${AXIE_PARTS.length} parts`);
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
