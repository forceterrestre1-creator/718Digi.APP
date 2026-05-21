import { Mistral } from '@mistralai/mistralai';
import { config } from '../config';

const client = new Mistral({
  apiKey: config.mistral.apiKey,
});

// Agent Digitalisation
export async function agentDigitalisation(input: string): Promise<string> {
  try {
    const message = await client.chat.complete({
      model: config.mistral.model,
      messages: [
        {
          role: 'user',
          content: `Tu es un expert en digitalisation et OCR. Ton rôle est d'analyser, extraire et structurer les données de documents numérisés.

Tâche: ${input}

Fournir une réponse structurée avec:
1. Données extraites
2. Qualité de l'extraction (0-100%)
3. Recommandations
4. Prochaines étapes`
        }
      ]
    });
    
    return message.choices[0].message.content || 'Pas de réponse';
  } catch (error) {
    console.error('Erreur Agent Digitalisation:', error);
    throw error;
  }
}

// Agent Conception
export async function agentConception(input: string): Promise<string> {
  try {
    const message = await client.chat.complete({
      model: config.mistral.model,
      messages: [
        {
          role: 'user',
          content: `Tu es un expert en design et conception graphique. Tu crées des concepts, des templates et des designs innovants.

Tâche: ${input}

Fournir:
1. Description du concept
2. Palette de couleurs proposée
3. Typographie recommandée
4. Éléments visuels clés
5. Fichiers à générer (.psd, .figma, .ai)`
        }
      ]
    });
    
    return message.choices[0].message.content || 'Pas de réponse';
  } catch (error) {
    console.error('Erreur Agent Conception:', error);
    throw error;
  }
}

// Agent Impression
export async function agentImpression(input: string): Promise<string> {
  try {
    const message = await client.chat.complete({
      model: config.mistral.model,
      messages: [
        {
          role: 'user',
          content: `Tu es un expert en gestion d'impression et de production. Tu gères les devis, commandes et formats d'export.

Tâche: ${input}

Fournir:
1. Devis détaillé (matériaux, quantité, prix)
2. Délai de production
3. Formats d'export requis
4. Contraintes techniques
5. Recommandations de qualité`
        }
      ]
    });
    
    return message.choices[0].message.content || 'Pas de réponse';
  } catch (error) {
    console.error('Erreur Agent Impression:', error);
    throw error;
  }
}

// Agent Support Client
export async function agentSupport(input: string): Promise<string> {
  try {
    const message = await client.chat.complete({
      model: config.mistral.model,
      messages: [
        {
          role: 'user',
          content: `Tu es un excellent agent de support client pour 718Digital. Tu réponds aux questions, résous les problèmes et fournis de l'assistance.

Question client: ${input}

Répondre avec:
1. Réponse directe et claire
2. Solutions proposées
3. Ressources disponibles
4. Escalade si nécessaire (contact support@718digital.com)`
        }
      ]
    });
    
    return message.choices[0].message.content || 'Pas de réponse';
  } catch (error) {
    console.error('Erreur Agent Support:', error);
    throw error;
  }
}

// Dispatcher d'agents
export async function executeAgent(agentType: string, input: string): Promise<string> {
  switch (agentType.toLowerCase()) {
    case 'digitalisation':
      return await agentDigitalisation(input);
    case 'conception':
      return await agentConception(input);
    case 'impression':
      return await agentImpression(input);
    case 'support':
      return await agentSupport(input);
    default:
      throw new Error(`Agent type '${agentType}' non reconnu`);
  }
}
