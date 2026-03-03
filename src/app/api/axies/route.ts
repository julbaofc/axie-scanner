import { NextRequest, NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

// GraphQL query to get axies with all 6 parts
const GET_AXIES_QUERY = `
  query GetAxiesByOwner($owner: String!, $from: Int, $size: Int) {
    axies(owner: $owner, from: $from, size: $size) {
      total
      results {
        id
        name
        class
        image
        stage
        parts {
          id
          name
          class
          type
          specialGenes
        }
        stats {
          hp
          speed
          skill
          morale
        }
      }
    }
  }
`;

interface AxiePart {
  id: string;
  name: string;
  class: string;
  type: string;
  specialGenes?: string;
}

interface AxieResult {
  id: string;
  name: string;
  class: string;
  image: string;
  stage: number;
  parts: AxiePart[];
  stats?: {
    hp: number;
    speed: number;
    skill: number;
    morale: number;
  };
}

interface AxieResponse {
  data: {
    axies: {
      total: number;
      results: AxieResult[];
    };
  };
  errors?: Array<{ message: string }>;
}

// Part type mapping (English to Portuguese)
const partTypeMap: Record<string, string> = {
  'eyes': 'Olhos',
  'ears': 'Orelhas',
  'horn': 'Chifre',
  'mouth': 'Boca',
  'back': 'Costas',
  'tail': 'Rabo'
};

// Axie class mapping (English to Portuguese)
const classMap: Record<string, string> = {
  'Plant': 'Planta',
  'Aquatic': 'Aquático',
  'Beast': 'Besta',
  'Bird': 'Pássaro',
  'Bug': 'Inseto',
  'Dusk': 'Crepúsculo',
  'Dawn': 'Aurora',
  'Mech': 'Mecânico',
  'Reptile': 'Réptil'
};

async function fetchAxiesByOwner(owner: string): Promise<{ total: number; axies: AxieResult[] }> {
  const allAxies: AxieResult[] = [];
  let from = 0;
  const size = 100;
  let total = 0;
  let hasMore = true;

  while (hasMore) {
    const requestBody = JSON.stringify({
      query: GET_AXIES_QUERY,
      variables: {
        owner: owner,
        from: from,
        size: size
      }
    });

    // Use curl to bypass Node.js fetch restrictions
    const curlCommand = `curl -s 'https://graphql-gateway.axieinfinity.com/graphql' \
      -H 'Content-Type: application/json' \
      -H 'User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36' \
      -H 'Origin: https://app.axieinfinity.com' \
      -H 'Referer: https://app.axieinfinity.com/' \
      --data-raw '${requestBody.replace(/'/g, "'\\''")}'`;

    try {
      const { stdout, stderr } = await execAsync(curlCommand, {
        maxBuffer: 1024 * 1024 * 10 // 10MB buffer
      });

      if (stderr && !stdout) {
        throw new Error(`curl error: ${stderr}`);
      }

      const data: AxieResponse = JSON.parse(stdout);

      if (data.errors) {
        throw new Error(data.errors.map((e: { message: string }) => e.message).join(', '));
      }

      if (!data.data || !data.data.axies) {
        throw new Error('Invalid response structure');
      }

      total = data.data.axies.total;
      allAxies.push(...data.data.axies.results);

      from += size;
      hasMore = allAxies.length < total;

    } catch (error) {
      console.error(`Error fetching axies:`, error);
      throw error;
    }
  }

  return { total, axies: allAxies };
}

function processAxieParts(parts: AxiePart[]) {
  const processedParts: Record<string, { id: string; name: string; class: string }> = {};

  for (const part of parts) {
    const partType = part.type.toLowerCase();
    if (partTypeMap[partType]) {
      processedParts[partType] = {
        id: part.id,
        name: part.name,
        class: part.class
      };
    }
  }

  return processedParts;
}

interface ProcessedAxie {
  id: string;
  name: string;
  image: string;
  stage: number;
  type: string;
  typeEn: string;
  hp: number | null;
  speed: number | null;
  skill: number | null;
  morale: number | null;
  boca: string;
  olhos: string;
  orelhas: string;
  chifre: string;
  costas: string;
  rabo: string;
  bocaId: string;
  olhosId: string;
  orelhasId: string;
  chifreId: string;
  costasId: string;
  raboId: string;
}

interface AccountResult {
  address: string;
  totalAxies: number;
  axies: ProcessedAxie[];
  success: boolean;
  error?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { addresses } = body;

    if (!addresses || !Array.isArray(addresses)) {
      return NextResponse.json(
        { error: 'É necessário fornecer uma lista de endereços Ronin' },
        { status: 400 }
      );
    }

    // Normalize addresses (replace ronin: with 0x)
    const normalizedAddresses = addresses.map(addr => {
      let address = addr.trim();
      if (address.startsWith('ronin:')) {
        address = address.replace('ronin:', '0x');
      }
      return address.toLowerCase();
    });

    const results: AccountResult[] = [];

    for (const address of normalizedAddresses) {
      try {
        const { total, axies } = await fetchAxiesByOwner(address);

        const processedAxies = axies.map(axie => {
          const parts = processAxieParts(axie.parts);

          return {
            id: axie.id,
            name: axie.name,
            image: axie.image,
            stage: axie.stage,
            type: classMap[axie.class] || axie.class,
            typeEn: axie.class,
            hp: axie.stats?.hp || null,
            speed: axie.stats?.speed || null,
            skill: axie.stats?.skill || null,
            morale: axie.stats?.morale || null,
            boca: parts['mouth']?.name || '-',
            olhos: parts['eyes']?.name || '-',
            orelhas: parts['ears']?.name || '-',
            chifre: parts['horn']?.name || '-',
            costas: parts['back']?.name || '-',
            rabo: parts['tail']?.name || '-',
            bocaId: parts['mouth']?.id || '-',
            olhosId: parts['eyes']?.id || '-',
            orelhasId: parts['ears']?.id || '-',
            chifreId: parts['horn']?.id || '-',
            costasId: parts['back']?.id || '-',
            raboId: parts['tail']?.id || '-'
          };
        });

        results.push({
          address: address,
          totalAxies: total,
          axies: processedAxies,
          success: true
        });

      } catch (error) {
        console.error(`Error fetching axies for ${address}:`, error);
        results.push({
          address: address,
          totalAxies: 0,
          axies: [],
          success: false,
          error: error instanceof Error ? error.message : 'Erro desconhecido'
        });
      }
    }

    return NextResponse.json({ results });

  } catch (error) {
    console.error('Error processing request:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
