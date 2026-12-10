/**
 * Guias explicativos (/guias, /guias/<slug>): textos curtos e originais que explicam
 * os termos jurídicos e os mecanismos que aparecem nos dossiês (estágios do processo,
 * colaboração premiada, leniência, ANPP, CPI). São conteúdo editorial estático, em
 * código (não vêm do D1), nos três idiomas; o português é o original.
 *
 * REGRAS (as mesmas dos dossiês): só afirmar o que está na fonte citada; nenhuma
 * pessoa é nomeada aqui; os guias explicam a regra geral e remetem aos dossiês
 * apenas como exemplos de onde o tema aparece. Ao mudar um texto, atualize
 * `updated` (data da revisão, AAAA-MM-DD).
 */
import type { Locale } from '@/lib/i18n';

export interface GuideSection {
  h: string;
  p: string[];
}

export interface GuideText {
  title: string;
  description: string;
  intro: string;
  sections: GuideSection[];
}

export interface GuideSource {
  label: Record<Locale, string>;
  url: string;
}

export interface Guide {
  slug: string;
  published: string;
  updated: string;
  /** Slugs de dossiês que ilustram o tema (todos existem no site). */
  examples: string[];
  sources: GuideSource[];
  text: Record<Locale, GuideText>;
}

/** Textos da interface dos guias. */
export const GUIDE_UI: Record<
  Locale,
  {
    nav: string;
    indexTitle: string;
    indexDescription: string;
    indexIntro: string;
    published: string;
    updated: string;
    by: string;
    sources: string;
    examples: string;
    examplesNote: string;
    breadcrumb: string;
    read: string;
    notLegalAdvice: string;
  }
> = {
  pt: {
    nav: 'Guias',
    indexTitle: 'Guias',
    indexDescription: 'Explicações curtas sobre os termos jurídicos e os mecanismos que aparecem nos dossiês: estágios do processo, delação, leniência e CPI.',
    indexIntro:
      'Explicações curtas, com as fontes oficiais, sobre os termos e mecanismos que aparecem nos dossiês. Servem para ler cada status jurídico com precisão. Não são parecer jurídico.',
    published: 'Publicado em',
    updated: 'Revisado em',
    by: 'Responsável editorial',
    sources: 'Fontes oficiais',
    examples: 'Dossiês em que o tema aparece',
    examplesNote: 'Os dossiês abaixo mencionam o tema; o guia explica a regra geral e não afirma nada sobre os casos.',
    breadcrumb: 'Guias',
    read: 'Ler o guia',
    notLegalAdvice: 'Texto informativo, não é parecer jurídico. Confira sempre a lei e a decisão original.',
  },
  en: {
    nav: 'Guides',
    indexTitle: 'Guides',
    indexDescription: 'Short explainers on the legal terms and mechanisms used in the dossiers: stages of a criminal case, plea deals, leniency agreements and parliamentary inquiries.',
    indexIntro:
      'Short explainers, with official sources, on the terms and mechanisms used in the dossiers. They help you read each legal status precisely. They are not legal advice.',
    published: 'Published',
    updated: 'Reviewed',
    by: 'Editor in charge',
    sources: 'Official sources',
    examples: 'Dossiers where the topic appears',
    examplesNote: 'The dossiers below mention the topic; the guide explains the general rule and says nothing about the cases.',
    breadcrumb: 'Guides',
    read: 'Read the guide',
    notLegalAdvice: 'Informational text, not legal advice. Always check the law and the original decision.',
  },
  es: {
    nav: 'Guías',
    indexTitle: 'Guías',
    indexDescription: 'Explicaciones breves sobre los términos jurídicos y los mecanismos de los dosieres: etapas del proceso, colaboración premiada, acuerdos de lenidad y CPI.',
    indexIntro:
      'Explicaciones breves, con fuentes oficiales, sobre los términos y mecanismos que aparecen en los dosieres. Sirven para leer con precisión cada estado jurídico. No son asesoramiento jurídico.',
    published: 'Publicado el',
    updated: 'Revisado el',
    by: 'Responsable editorial',
    sources: 'Fuentes oficiales',
    examples: 'Dosieres en los que aparece el tema',
    examplesNote: 'Los dosieres siguientes mencionan el tema; la guía explica la regla general y no afirma nada sobre los casos.',
    breadcrumb: 'Guías',
    read: 'Leer la guía',
    notLegalAdvice: 'Texto informativo, no es asesoramiento jurídico. Compruebe siempre la ley y la decisión original.',
  },
};

const CF = 'https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm';
const CPP = 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del3689.htm';
const L12830 = 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/lei/l12830.htm';
const L12850 = 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/lei/l12850.htm';
const L12846 = 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/lei/l12846.htm';

export const GUIDES: Guide[] = [
  {
    slug: 'estagios-do-processo-penal',
    published: '2026-12-10',
    updated: '2026-12-10',
    examples: ['mensalao', 'lava-jato', 'operacao-calicute'],
    sources: [
      { label: { pt: 'Constituição Federal, art. 5º, LVII', en: 'Federal Constitution, art. 5, LVII', es: 'Constitución Federal, art. 5, LVII' }, url: CF },
      { label: { pt: 'Código de Processo Penal (arts. 18, 41, 395, 396 e 397)', en: 'Code of Criminal Procedure (arts. 18, 41, 395, 396 and 397)', es: 'Código de Proceso Penal (arts. 18, 41, 395, 396 y 397)' }, url: CPP },
      { label: { pt: 'Lei 12.830/2013 (investigação conduzida pelo delegado)', en: 'Law 12,830/2013 (police investigation)', es: 'Ley 12.830/2013 (investigación policial)' }, url: L12830 },
    ],
    text: {
      pt: {
        title: 'Do inquérito à condenação: os estágios de um processo penal',
        description: 'O que significam investigado, indiciado, denunciado, réu e condenado, e por que a Teia usa cada termo com precisão.',
        intro:
          'Notícias costumam misturar "investigado", "acusado" e "culpado" como se fossem a mesma coisa. Não são. Cada termo marca uma etapa diferente, e a Constituição diz que ninguém é considerado culpado até o trânsito em julgado de sentença penal condenatória (art. 5º, LVII). Por isso cada vínculo da Teia traz o estágio exato em que o fato se encontra.',
        sections: [
          {
            h: 'Investigado',
            p: [
              'Investigado é quem é alvo de apuração, por exemplo em um inquérito policial. A Lei 12.830/2013 diz que cabe ao delegado de polícia conduzir a investigação criminal por inquérito policial ou outro procedimento previsto em lei, com o objetivo de apurar as circunstâncias, a materialidade e a autoria das infrações penais (art. 2º, § 1º).',
              'Ser investigado não é ser acusado. É o estágio mais inicial e o que menos diz sobre o desfecho: o procedimento pode terminar em arquivamento. O Código de Processo Penal prevê, inclusive, que depois de ordenado o arquivamento a autoridade policial pode fazer novas pesquisas se tiver notícia de outras provas (art. 18).',
            ],
          },
          {
            h: 'Indiciado',
            p: [
              'O indiciamento é privativo do delegado de polícia e deve ser um ato fundamentado, com análise técnico-jurídica do fato que indique autoria, materialidade e suas circunstâncias (Lei 12.830/2013, art. 2º, § 6º).',
              'Indiciar é uma conclusão da polícia sobre o que a investigação reuniu. Não é uma acusação formal na Justiça: quem decide se haverá ação penal é o Ministério Público.',
            ],
          },
          {
            h: 'Denunciado',
            p: [
              'A denúncia é a peça pela qual o Ministério Público formaliza a acusação. Ela deve conter a exposição do fato criminoso com todas as suas circunstâncias, a qualificação do acusado e a classificação do crime (CPP, art. 41).',
              'O juiz pode rejeitar a denúncia quando ela for manifestamente inepta, quando faltar pressuposto processual ou condição da ação penal, ou quando faltar justa causa (CPP, art. 395). Enquanto isso não é decidido, a pessoa é "denunciada", e a Teia escreve "denunciado, recebimento pendente".',
            ],
          },
          {
            h: 'Réu',
            p: [
              'Nos procedimentos ordinário e sumário, se não rejeitar a denúncia de imediato, o juiz a recebe e ordena a citação do acusado para responder por escrito em 10 dias (CPP, art. 396). A partir do recebimento, a pessoa é ré em um processo penal.',
              'Ser réu também não é ser culpado. Depois da resposta, o juiz deve absolver sumariamente o acusado quando verificar, por exemplo, a existência manifesta de causa que exclua a ilicitude do fato ou a culpabilidade do agente (CPP, art. 397).',
            ],
          },
          {
            h: 'Condenado, absolvido e os desfechos que não são nenhum dos dois',
            p: [
              'Só uma sentença condenatória transforma o réu em condenado. A Teia distingue "condenado em primeira instância" (cabe recurso, então a pessoa ainda não é considerada culpada pela Constituição) de "condenado com trânsito em julgado" (a condenação se tornou definitiva).',
              'Existem ainda desfechos que não são condenação nem absolvição por mérito: a anulação de um ato ou de uma condenação por vício processual (o caso pode recomeçar ou não, mas isso não equivale a inocência) e a prescrição, que extingue a punibilidade sem declarar a pessoa inocente nem culpada. Acordos como a leniência e o acordo de não persecução penal também não são condenações; veja o guia sobre acordos.',
            ],
          },
          {
            h: 'Como a Teia usa esses termos',
            p: [
              'Cada vínculo de um dossiê recebe um status jurídico e a fonte que o sustenta. Quando uma pessoa passa de um estágio a outro, o dossiê é atualizado e a mudança é registrada na página de Correções e atualizações. A posição da defesa e as decisões favoráveis aos citados entram com o mesmo peso das acusações.',
            ],
          },
        ],
      },
      en: {
        title: 'From inquiry to conviction: the stages of a criminal case in Brazil',
        description: 'What "investigated", "indicted by police", "charged", "defendant" and "convicted" mean, and why Teia uses each term precisely.',
        intro:
          'News reports often treat "investigated", "accused" and "guilty" as if they meant the same thing. They do not. Each term marks a different stage, and the Constitution says nobody is considered guilty until a criminal conviction can no longer be appealed (art. 5, LVII). That is why every link on Teia shows the exact stage the fact has reached.',
        sections: [
          {
            h: 'Investigated',
            p: [
              'An investigated person is the subject of an inquiry, for example a police inquiry (inquérito policial). Law 12,830/2013 says the police chief (delegado) leads the criminal investigation through a police inquiry or another procedure set by law, in order to establish the circumstances, the material facts and the authorship of offences (art. 2, § 1).',
              'Being investigated does not mean being accused. It is the earliest stage and says the least about the outcome: the procedure can end in closure. The Code of Criminal Procedure even provides that, after a closure is ordered, the police may carry out new inquiries if they learn of other evidence (art. 18).',
            ],
          },
          {
            h: 'Indicted by police (indiciado)',
            p: [
              'The indiciamento is reserved to the police chief and must be a reasoned act, with a technical-legal analysis of the facts indicating authorship, material facts and circumstances (Law 12,830/2013, art. 2, § 6).',
              'It is the police\'s conclusion about what the investigation gathered. It is not a formal accusation in court: it is the Public Prosecution Service (Ministério Público) that decides whether a criminal action follows.',
            ],
          },
          {
            h: 'Charged (denunciado)',
            p: [
              'The denúncia is the document by which the prosecutors formalise the accusation. It must set out the criminal act with all its circumstances, identify the accused and classify the offence (Code of Criminal Procedure, art. 41).',
              'The judge may reject the charge if it is manifestly inept, if a procedural requirement or a condition for the criminal action is missing, or if there is no just cause (art. 395). Until that is decided, the person is "charged", and Teia writes "charged, acceptance pending".',
            ],
          },
          {
            h: 'Defendant (réu)',
            p: [
              'In the ordinary and summary procedures, if the judge does not reject the charge outright, the judge accepts it and orders the accused to be served, to answer in writing within 10 days (art. 396). From acceptance on, the person is a defendant in a criminal case.',
              'Being a defendant is not being guilty either. After the answer, the judge must acquit summarily when, for example, there is a manifest cause excluding the unlawfulness of the act or the culpability of the agent (art. 397).',
            ],
          },
          {
            h: 'Convicted, acquitted, and outcomes that are neither',
            p: [
              'Only a conviction judgment makes a defendant a convicted person. Teia distinguishes "convicted at first instance" (an appeal is possible, so under the Constitution the person is not yet considered guilty) from "convicted, final" (the conviction can no longer be appealed).',
              'There are also outcomes that are neither a conviction nor an acquittal on the merits: the annulment of an act or conviction for a procedural defect (the case may restart or not, but that is not innocence) and limitation (prescrição), which extinguishes punishability without declaring the person innocent or guilty. Agreements such as leniency and the non-prosecution agreement are not convictions either; see the guide on agreements.',
            ],
          },
          {
            h: 'How Teia uses these terms',
            p: [
              'Each link in a dossier carries a legal status and the source that supports it. When a person moves from one stage to another, the dossier is updated and the change is logged on the Corrections and updates page. The defence\'s position and decisions favourable to the people named carry the same weight as the accusations.',
            ],
          },
        ],
      },
      es: {
        title: 'De la investigación a la condena: las etapas de un proceso penal en Brasil',
        description: 'Qué significan investigado, indiciado, denunciado, acusado y condenado, y por qué Teia usa cada término con precisión.',
        intro:
          'Las noticias suelen mezclar "investigado", "acusado" y "culpable" como si fueran lo mismo. No lo son. Cada término marca una etapa distinta, y la Constitución dice que nadie es considerado culpable hasta que la sentencia penal condenatoria sea firme (art. 5, LVII). Por eso cada vínculo de Teia indica la etapa exacta en que se encuentra el hecho.',
        sections: [
          {
            h: 'Investigado',
            p: [
              'Investigado es quien es objeto de una indagación, por ejemplo un inquérito policial. La Ley 12.830/2013 establece que corresponde al delegado de policía dirigir la investigación criminal mediante inquérito policial u otro procedimiento previsto en la ley, con el fin de determinar las circunstancias, la materialidad y la autoría de las infracciones penales (art. 2, § 1).',
              'Ser investigado no es ser acusado. Es la etapa más temprana y la que menos dice sobre el desenlace: el procedimiento puede terminar archivado. El Código de Proceso Penal prevé incluso que, ordenado el archivo, la policía puede hacer nuevas diligencias si tiene noticia de otras pruebas (art. 18).',
            ],
          },
          {
            h: 'Indiciado',
            p: [
              'El indiciamento es privativo del delegado de policía y debe ser un acto fundamentado, con análisis técnico-jurídico del hecho que indique autoría, materialidad y circunstancias (Ley 12.830/2013, art. 2, § 6).',
              'Es la conclusión de la policía sobre lo reunido en la investigación. No es una acusación formal ante la justicia: quien decide si habrá acción penal es el Ministerio Público.',
            ],
          },
          {
            h: 'Denunciado',
            p: [
              'La denúncia es el escrito con el que el Ministerio Público formaliza la acusación. Debe contener la exposición del hecho delictivo con todas sus circunstancias, la identificación del acusado y la clasificación del delito (Código de Proceso Penal, art. 41).',
              'El juez puede rechazar la denúncia cuando sea manifiestamente inepta, cuando falte un presupuesto procesal o una condición de la acción penal, o cuando falte justa causa (art. 395). Mientras no se decide, la persona está "denunciada", y Teia escribe "denunciado, admisión pendiente".',
            ],
          },
          {
            h: 'Acusado en proceso (réu)',
            p: [
              'En los procedimientos ordinario y sumario, si no rechaza la denúncia de plano, el juez la admite y ordena citar al acusado para que responda por escrito en 10 días (art. 396). Desde la admisión, la persona es parte acusada en un proceso penal.',
              'Ser réu tampoco es ser culpable. Tras la respuesta, el juez debe absolver sumariamente cuando verifique, por ejemplo, la existencia manifiesta de una causa que excluya la ilicitud del hecho o la culpabilidad del agente (art. 397).',
            ],
          },
          {
            h: 'Condenado, absuelto y desenlaces que no son ninguno de los dos',
            p: [
              'Solo una sentencia condenatoria convierte al acusado en condenado. Teia distingue "condenado en primera instancia" (cabe recurso, así que según la Constitución la persona aún no se considera culpable) de "condenado con sentencia firme" (la condena ya no admite recurso).',
              'Hay también desenlaces que no son condena ni absolución de fondo: la anulación de un acto o de una condena por vicio procesal (el caso puede reiniciarse o no, pero eso no equivale a inocencia) y la prescripción, que extingue la punibilidad sin declarar a la persona inocente ni culpable. Acuerdos como la lenidad y el acuerdo de no persecución penal tampoco son condenas; véase la guía sobre acuerdos.',
            ],
          },
          {
            h: 'Cómo usa Teia estos términos',
            p: [
              'Cada vínculo de un dosier lleva un estado jurídico y la fuente que lo respalda. Cuando una persona pasa de una etapa a otra, el dosier se actualiza y el cambio queda registrado en la página de Correcciones y actualizaciones. La posición de la defensa y las decisiones favorables a los citados pesan lo mismo que las acusaciones.',
            ],
          },
        ],
      },
    },
  },
  {
    slug: 'delacao-leniencia-e-acordo-de-nao-persecucao',
    published: '2026-12-10',
    updated: '2026-12-10',
    examples: ['lava-jato', 'operacao-greenfield', 'operacao-calicute'],
    sources: [
      { label: { pt: 'Lei 12.850/2013 (colaboração premiada), arts. 3º-A e 4º', en: 'Law 12,850/2013 (plea bargain), arts. 3-A and 4', es: 'Ley 12.850/2013 (colaboración premiada), arts. 3-A y 4' }, url: L12850 },
      { label: { pt: 'Lei 12.846/2013 (Lei Anticorrupção, leniência), arts. 6º e 16', en: 'Law 12,846/2013 (Anti-Corruption Law, leniency), arts. 6 and 16', es: 'Ley 12.846/2013 (Ley Anticorrupción, lenidad), arts. 6 y 16' }, url: L12846 },
      { label: { pt: 'Código de Processo Penal, art. 28-A (acordo de não persecução penal)', en: 'Code of Criminal Procedure, art. 28-A (non-prosecution agreement)', es: 'Código de Proceso Penal, art. 28-A (acuerdo de no persecución penal)' }, url: CPP },
    ],
    text: {
      pt: {
        title: 'Delação, leniência e acordo de não persecução: o que cada um é',
        description: 'A diferença entre colaboração premiada, acordo de leniência e acordo de não persecução penal, e por que nenhum deles é uma condenação.',
        intro:
          'Em casos de corrupção, três tipos de acordo aparecem o tempo todo e costumam ser confundidos. Eles valem para pessoas diferentes, seguem leis diferentes e produzem efeitos diferentes. Nenhum deles é, por si, uma sentença de culpa de quem é citado.',
        sections: [
          {
            h: 'Colaboração premiada (a "delação")',
            p: [
              'A Lei 12.850/2013 define o acordo de colaboração premiada como um negócio jurídico processual e meio de obtenção de prova, que pressupõe utilidade e interesse públicos (art. 3º-A). Quem colabora com a investigação pode receber benefícios: o juiz, a requerimento das partes, pode conceder o perdão judicial, reduzir em até dois terços a pena privativa de liberdade ou substituí-la por pena restritiva de direitos, desde que a colaboração seja efetiva e voluntária e leve a resultados previstos na lei, como a identificação de coautores e partícipes ou a revelação da estrutura da organização criminosa (art. 4º).',
              'O acordo precisa ser homologado pelo juiz, que verifica sua regularidade, legalidade e voluntariedade (art. 4º, § 7º). A lei também limita o peso da delação: medidas cautelares, o recebimento de denúncia e a sentença condenatória não podem se basear apenas nas declarações do colaborador (art. 4º, § 16).',
              'Por isso a Teia trata a delação como alegação do colaborador, escrita como "segundo delação de X". Uma delação, sozinha, não leva uma pessoa citada ao status de condenada.',
            ],
          },
          {
            h: 'Acordo de leniência',
            p: [
              'A leniência é um acordo com pessoas jurídicas (empresas), previsto na Lei 12.846/2013, a Lei Anticorrupção. Os órgãos públicos competentes podem celebrá-lo com empresas responsáveis por atos lesivos à administração pública que colaborem efetivamente com a investigação e o processo administrativo (art. 16).',
              'O acordo isenta a empresa de sanções como a publicação extraordinária da decisão condenatória e reduz em até dois terços o valor da multa (art. 16, § 2º). A multa administrativa da lei varia de 0,1% a 20% do faturamento bruto do último exercício (art. 6º, I). E o acordo não exime a empresa da obrigação de reparar integralmente o dano causado (art. 16, § 3º).',
              'Leniência vale para a empresa, não para as pessoas físicas que atuaram nela, e não é condenação.',
            ],
          },
          {
            h: 'Acordo de não persecução penal (ANPP)',
            p: [
              'O ANPP está no Código de Processo Penal (art. 28-A). Quando não for caso de arquivamento e o investigado tiver confessado formal e circunstancialmente a prática de infração penal sem violência ou grave ameaça e com pena mínima inferior a quatro anos, o Ministério Público poderá propor o acordo, desde que seja necessário e suficiente para a reprovação e prevenção do crime.',
              'Em troca de não ser denunciada, a pessoa cumpre condições, como reparar o dano ou restituir a coisa, renunciar a bens e direitos que sejam instrumento, produto ou proveito do crime, prestar serviço à comunidade ou pagar prestação pecuniária. Não é uma condenação.',
            ],
          },
          {
            h: 'Resumo',
            p: [
              'Delação: pessoa física que colabora com a investigação; vira alegação, não prova de culpa. Leniência: empresa que colabora; não é condenação e não livra o dever de reparar o dano. ANPP: investigado que confessa e cumpre condições para não ser denunciado; não é condenação. Em todos os casos, a Teia registra o acordo pelo nome, indica quem o fez e com qual órgão, e não o usa para afirmar a culpa de terceiros.',
            ],
          },
        ],
      },
      en: {
        title: 'Plea deals, leniency and non-prosecution agreements: what each one is',
        description: 'The difference between a plea bargain (colaboração premiada), a leniency agreement and a non-prosecution agreement, and why none of them is a conviction.',
        intro:
          'In corruption cases three kinds of agreement appear all the time and are often confused. They apply to different parties, follow different laws and have different effects. None of them is, by itself, a finding of guilt against anyone named.',
        sections: [
          {
            h: 'Plea bargain (colaboração premiada, the "delação")',
            p: [
              'Law 12,850/2013 defines the plea-bargain agreement as a procedural legal transaction and a means of obtaining evidence, which presupposes public utility and interest (art. 3-A). A person who cooperates with the investigation may receive benefits: the judge, at the request of the parties, may grant judicial pardon, reduce a custodial sentence by up to two thirds or replace it with restrictions on rights, provided the cooperation is effective and voluntary and produces results listed in the law, such as identifying co-perpetrators and participants or revealing the structure of the criminal organisation (art. 4).',
              'The judge must approve the agreement, checking that it is regular, lawful and voluntary (art. 4, § 7). The law also limits the weight of such statements: precautionary measures, the acceptance of a charge and a conviction cannot rest only on the statements of the cooperating person (art. 4, § 16).',
              'That is why Teia treats a plea-bargain statement as an allegation by the cooperating person, written as "according to the plea statement of X". On its own it does not take a named person to convicted status.',
            ],
          },
          {
            h: 'Leniency agreement',
            p: [
              'Leniency is an agreement with legal entities (companies) under Law 12,846/2013, the Anti-Corruption Law. The competent public bodies may sign it with companies responsible for acts harming the public administration that cooperate effectively with the investigation and the administrative proceeding (art. 16).',
              'The agreement exempts the company from sanctions such as the extraordinary publication of the conviction decision and reduces the applicable fine by up to two thirds (art. 16, § 2). The law\'s administrative fine ranges from 0.1% to 20% of gross revenue for the last financial year (art. 6, I). And the agreement does not release the company from the duty to repair the damage in full (art. 16, § 3).',
              'Leniency covers the company, not the individuals who acted for it, and it is not a conviction.',
            ],
          },
          {
            h: 'Non-prosecution agreement (ANPP)',
            p: [
              'The ANPP is in the Code of Criminal Procedure (art. 28-A). When closure of the case is not appropriate and the investigated person has formally and in detail confessed to an offence committed without violence or serious threat, with a minimum penalty under four years, the prosecutors may offer the agreement if it is necessary and sufficient to reprove and prevent the crime.',
              'In exchange for not being charged, the person meets conditions such as repairing the damage or returning the property, waiving assets and rights that were instruments, product or proceeds of the crime, doing community service or paying a pecuniary benefit. It is not a conviction.',
            ],
          },
          {
            h: 'In short',
            p: [
              'Plea bargain: an individual cooperating with the investigation; it becomes an allegation, not proof of guilt. Leniency: a company that cooperates; not a conviction and no release from repairing the damage. ANPP: an investigated person who confesses and meets conditions so as not to be charged; not a conviction. In every case Teia records the agreement by name, says who made it and with which body, and does not use it to assert the guilt of third parties.',
            ],
          },
        ],
      },
      es: {
        title: 'Colaboración premiada, lenidad y acuerdo de no persecución: qué es cada uno',
        description: 'La diferencia entre colaboración premiada, acuerdo de lenidad y acuerdo de no persecución penal, y por qué ninguno es una condena.',
        intro:
          'En los casos de corrupción aparecen constantemente tres tipos de acuerdo que suelen confundirse. Se aplican a partes distintas, siguen leyes distintas y producen efectos distintos. Ninguno es, por sí solo, una declaración de culpa de quien aparece citado.',
        sections: [
          {
            h: 'Colaboración premiada (la "delación")',
            p: [
              'La Ley 12.850/2013 define el acuerdo de colaboración premiada como un negocio jurídico procesal y un medio de obtención de prueba, que presupone utilidad e interés públicos (art. 3-A). Quien colabora con la investigación puede recibir beneficios: el juez, a petición de las partes, puede conceder el perdón judicial, reducir hasta dos tercios la pena privativa de libertad o sustituirla por una pena restrictiva de derechos, siempre que la colaboración sea efectiva y voluntaria y produzca los resultados previstos en la ley, como la identificación de coautores y partícipes o la revelación de la estructura de la organización criminal (art. 4).',
              'El juez debe homologar el acuerdo, verificando su regularidad, legalidad y voluntariedad (art. 4, § 7). La ley limita además el peso de esas declaraciones: las medidas cautelares, la admisión de la denúncia y la sentencia condenatoria no pueden basarse solo en las declaraciones del colaborador (art. 4, § 16).',
              'Por eso Teia trata la delación como una alegación del colaborador, escrita "según la delación de X". Por sí sola no lleva a una persona citada al estado de condenada.',
            ],
          },
          {
            h: 'Acuerdo de lenidad (leniência)',
            p: [
              'La lenidad es un acuerdo con personas jurídicas (empresas) previsto en la Ley 12.846/2013, la Ley Anticorrupción. Los órganos públicos competentes pueden celebrarlo con empresas responsables de actos lesivos contra la administración pública que colaboren efectivamente con la investigación y el proceso administrativo (art. 16).',
              'El acuerdo exime a la empresa de sanciones como la publicación extraordinaria de la decisión condenatoria y reduce hasta dos tercios la multa aplicable (art. 16, § 2). La multa administrativa de la ley va del 0,1 % al 20 % de la facturación bruta del último ejercicio (art. 6, I). Y el acuerdo no exime a la empresa de la obligación de reparar íntegramente el daño causado (art. 16, § 3).',
              'La lenidad vale para la empresa, no para las personas físicas que actuaron en ella, y no es una condena.',
            ],
          },
          {
            h: 'Acuerdo de no persecución penal (ANPP)',
            p: [
              'El ANPP está en el Código de Proceso Penal (art. 28-A). Cuando no corresponde el archivo y el investigado ha confesado formal y circunstanciadamente una infracción sin violencia ni grave amenaza y con pena mínima inferior a cuatro años, el Ministerio Público puede proponer el acuerdo, siempre que sea necesario y suficiente para la reprobación y prevención del delito.',
              'A cambio de no ser denunciada, la persona cumple condiciones como reparar el daño o restituir la cosa, renunciar a bienes y derechos que sean instrumento, producto o provecho del delito, prestar servicios a la comunidad o pagar una prestación pecuniaria. No es una condena.',
            ],
          },
          {
            h: 'En resumen',
            p: [
              'Colaboración premiada: persona física que colabora con la investigación; es una alegación, no prueba de culpa. Lenidad: empresa que colabora; no es condena ni libera de reparar el daño. ANPP: investigado que confiesa y cumple condiciones para no ser denunciado; no es condena. En todos los casos Teia registra el acuerdo por su nombre, indica quién lo hizo y con qué órgano, y no lo usa para afirmar la culpa de terceros.',
            ],
          },
        ],
      },
    },
  },
  {
    slug: 'como-funciona-uma-cpi',
    published: '2026-12-10',
    updated: '2026-12-10',
    examples: ['sanguessugas', 'anoes-orcamento', 'pc-farias'],
    sources: [{ label: { pt: 'Constituição Federal, art. 58, § 3º', en: 'Federal Constitution, art. 58, § 3', es: 'Constitución Federal, art. 58, § 3' }, url: CF }],
    text: {
      pt: {
        title: 'Como funciona uma CPI e o que ela pode (e não pode) concluir',
        description: 'Como nasce uma Comissão Parlamentar de Inquérito, quais poderes tem e por que o relatório final não é uma condenação.',
        intro:
          'Várias investigações que aparecem nos dossiês começaram ou passaram por Comissões Parlamentares de Inquérito (CPIs). Entender o que uma CPI é, e o que ela não é, evita confundir um relatório parlamentar com uma decisão judicial.',
        sections: [
          {
            h: 'Como nasce',
            p: [
              'A Constituição prevê que as CPIs são criadas pela Câmara dos Deputados e pelo Senado Federal, em conjunto ou separadamente, mediante requerimento de um terço dos seus membros (art. 58, § 3º).',
              'O requerimento precisa indicar um fato determinado e um prazo certo. Uma CPI não é uma investigação aberta sobre tudo e sem fim: o texto constitucional a limita a apurar um fato específico, por tempo definido.',
            ],
          },
          {
            h: 'O que pode fazer',
            p: [
              'As CPIs têm poderes de investigação próprios das autoridades judiciais, além de outros previstos nos regimentos das respectivas Casas (art. 58, § 3º).',
            ],
          },
          {
            h: 'O que não pode',
            p: [
              'A CPI não julga nem condena. A Constituição diz que as conclusões, se for o caso, são encaminhadas ao Ministério Público, para que promova a responsabilidade civil ou criminal dos infratores (art. 58, § 3º). Quem decide se haverá ação é o Ministério Público, e quem decide sobre culpa é o Judiciário.',
              'Por isso o relatório final de uma CPI é uma fonte oficial importante, mas é um documento político e investigativo: indicar alguém no relatório não é denunciar nem condenar essa pessoa.',
            ],
          },
          {
            h: 'Como a Teia usa as CPIs',
            p: [
              'Quando um dossiê cita uma CPI, o relatório entra como documento oficial, e o estágio jurídico de cada pessoa é indicado à parte, com base no que o Ministério Público e a Justiça decidiram depois. A posição da defesa é registrada com o mesmo peso. Veja nos dossiês abaixo como isso aparece em cada caso.',
            ],
          },
        ],
      },
      en: {
        title: 'How a parliamentary inquiry (CPI) works and what it can and cannot conclude',
        description: 'How a Parliamentary Commission of Inquiry (CPI) is created, what powers it has and why its final report is not a conviction.',
        intro:
          'Several investigations in the dossiers began with, or went through, Parliamentary Commissions of Inquiry (CPIs). Understanding what a CPI is, and what it is not, avoids confusing a parliamentary report with a court decision.',
        sections: [
          {
            h: 'How one is created',
            p: [
              'The Constitution provides that CPIs are created by the Chamber of Deputies and the Federal Senate, jointly or separately, on the request of one third of their members (art. 58, § 3).',
              'The request must state a specific fact and a fixed term. A CPI is not an open-ended inquiry into everything: the constitutional text limits it to investigating one specific fact, for a set period.',
            ],
          },
          {
            h: 'What it can do',
            p: [
              'CPIs have investigative powers of the kind held by judicial authorities, plus others set out in the rules of each House (art. 58, § 3).',
            ],
          },
          {
            h: 'What it cannot do',
            p: [
              'A CPI does not try or convict anyone. The Constitution says its conclusions, where appropriate, are sent to the Public Prosecution Service, so that it pursues civil or criminal liability of the wrongdoers (art. 58, § 3). The prosecutors decide whether a case is brought, and the courts decide on guilt.',
              'So a CPI final report is an important official source, but it is a political and investigative document: naming someone in a report is not charging or convicting that person.',
            ],
          },
          {
            h: 'How Teia uses CPIs',
            p: [
              'When a dossier cites a CPI, the report is recorded as an official document, and each person\'s legal stage is shown separately, based on what the prosecutors and the courts decided afterwards. The defence\'s position is recorded with the same weight. See the dossiers below for how this appears in each case.',
            ],
          },
        ],
      },
      es: {
        title: 'Cómo funciona una CPI y qué puede (y no puede) concluir',
        description: 'Cómo nace una Comisión Parlamentaria de Investigación, qué poderes tiene y por qué su informe final no es una condena.',
        intro:
          'Varias investigaciones de los dosieres comenzaron o pasaron por Comisiones Parlamentarias de Investigación (CPI). Entender qué es una CPI, y qué no es, evita confundir un informe parlamentario con una decisión judicial.',
        sections: [
          {
            h: 'Cómo nace',
            p: [
              'La Constitución prevé que las CPI son creadas por la Cámara de Diputados y por el Senado Federal, conjunta o separadamente, a petición de un tercio de sus miembros (art. 58, § 3).',
              'La petición debe indicar un hecho determinado y un plazo cierto. Una CPI no es una investigación abierta sobre todo y sin fin: el texto constitucional la limita a investigar un hecho concreto durante un tiempo definido.',
            ],
          },
          {
            h: 'Qué puede hacer',
            p: [
              'Las CPI tienen poderes de investigación propios de las autoridades judiciales, además de otros previstos en los reglamentos de cada Cámara (art. 58, § 3).',
            ],
          },
          {
            h: 'Qué no puede hacer',
            p: [
              'La CPI no juzga ni condena. La Constitución dice que sus conclusiones, en su caso, se remiten al Ministerio Público para que promueva la responsabilidad civil o penal de los infractores (art. 58, § 3). Quien decide si habrá acción es el Ministerio Público, y quien decide sobre la culpa es el Poder Judicial.',
              'Por eso el informe final de una CPI es una fuente oficial importante, pero es un documento político e investigativo: nombrar a alguien en el informe no es denunciarlo ni condenarlo.',
            ],
          },
          {
            h: 'Cómo usa Teia las CPI',
            p: [
              'Cuando un dosier cita una CPI, el informe se registra como documento oficial y el estado jurídico de cada persona se indica aparte, según lo que el Ministerio Público y la justicia decidieron después. La posición de la defensa se registra con el mismo peso. Vea en los dosieres siguientes cómo aparece en cada caso.',
            ],
          },
        ],
      },
    },
  },
];

/** Títulos dos dossiês usados como exemplo (os mesmos das páginas dos dossiês, em português). */
export const EXAMPLE_TITLES: Record<string, string> = {
  'lava-jato': 'Operação Lava Jato / Escândalo do Petrolão',
  mensalao: 'Mensalão (Ação Penal 470)',
  'operacao-calicute': 'Operação Calicute',
  'operacao-greenfield': 'Operação Greenfield / Fraudes nos Fundos de Pensão',
  sanguessugas: 'Máfia dos Sanguessugas',
  'anoes-orcamento': 'Anões do Orçamento',
  'pc-farias': 'Esquema PC Farias',
};

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
