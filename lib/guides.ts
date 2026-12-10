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
const STF_FORO = 'https://noticias.stf.jus.br/postsnoticias/acoes-contra-autoridades-permanecem-no-stf-mesmo-apos-saida-do-cargo/';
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
  {
    slug: 'foro-por-prerrogativa-de-funcao',
    published: '2026-12-10',
    updated: '2026-12-10',
    examples: ['operacao-calicute', 'operacao-make-up', 'operacao-cavalo-de-troia'],
    sources: [
      { label: { pt: 'Constituição Federal, arts. 29 (X), 53, 102 (I) e 105 (I, a)', en: 'Federal Constitution, arts. 29 (X), 53, 102 (I) and 105 (I, a)', es: 'Constitución Federal, arts. 29 (X), 53, 102 (I) y 105 (I, a)' }, url: CF },
      { label: { pt: 'STF, 12/03/2025: processos penais contra autoridades permanecem no STF mesmo após saída do cargo', en: 'STF, 12 March 2025: criminal cases against officials stay at the STF after they leave office', es: 'STF, 12/03/2025: los procesos penales contra autoridades permanecen en el STF tras dejar el cargo' }, url: STF_FORO },
    ],
    text: {
      pt: {
        title: 'Foro privilegiado: quem tem, qual tribunal julga e o que a regra não significa',
        description: 'O que é o foro por prerrogativa de função, quais autoridades são julgadas pelo STF, pelo STJ e pelos tribunais de justiça, e o que o STF decidiu em 2018 e 2025.',
        intro:
          '"Foro privilegiado" é o nome popular do foro por prerrogativa de função: a regra que define qual tribunal julga certas autoridades em processos criminais. Ela muda o tribunal, não o resultado. Não é imunidade contra o processo nem garantia de absolvição.',
        sections: [
          {
            h: 'Quem é julgado por qual tribunal',
            p: [
              'Pela Constituição, o Supremo Tribunal Federal processa e julga, nas infrações penais comuns, o Presidente da República, o Vice-Presidente, os membros do Congresso Nacional, os ministros do próprio STF e o Procurador-Geral da República (art. 102, I, b). Ministros de Estado, comandantes das Forças Armadas, membros de tribunais superiores e do Tribunal de Contas da União e chefes de missão diplomática permanente respondem no STF tanto por crimes comuns quanto por crimes de responsabilidade (art. 102, I, c, segundo o resumo da própria Corte).',
              'Os governadores dos estados e do Distrito Federal são julgados pelo Superior Tribunal de Justiça nos crimes comuns (art. 105, I, a). O julgamento de prefeitos cabe ao Tribunal de Justiça (art. 29, X).',
              'No caso de deputados federais e senadores, a regra vale a partir da expedição do diploma (art. 53, § 1º).',
            ],
          },
          {
            h: 'O que mudou: 2018 e 2025',
            p: [
              'Em maio de 2018, ao julgar uma questão de ordem na AP 937, o Plenário do STF firmou que o foro se aplica apenas aos crimes cometidos durante o exercício do cargo e relacionados às funções desempenhadas.',
              'Em março de 2025, no julgamento conjunto do HC 232627 e do Inq 4787 (sessão virtual encerrada em 11/3), o STF decidiu, por maioria, que o foro continua depois que a autoridade deixa o cargo, quando o crime foi cometido no cargo e em razão dele, mesmo que o inquérito ou a ação penal comecem depois do fim do exercício. A decisão tem aplicação imediata e preserva os atos já praticados. Quatro ministros divergiram, por entenderem que o foro acaba com o fim do exercício do cargo.',
              'Esse entendimento pode ser revisto. Confira sempre se houve decisão posterior do STF.',
            ],
          },
          {
            h: 'O que a regra não significa',
            p: [
              'Foro não impede investigação nem processo: só define o tribunal. Parlamentares têm outra proteção, a possibilidade de sustação. Recebida a denúncia contra senador ou deputado por crime ocorrido após a diplomação, o STF dá ciência à Casa, que, por iniciativa de partido nela representado e voto da maioria de seus membros, pode sustar o andamento da ação até a decisão final. O pedido deve ser apreciado em até 45 dias, e a sustação suspende a prescrição enquanto durar o mandato (art. 53, §§ 3º a 5º).',
              'Também não confundir com a imunidade para opiniões, palavras e votos (art. 53, caput) e com a regra de que, desde a diplomação, parlamentares só podem ser presos em flagrante de crime inafiançável, caso em que a Casa decide por maioria sobre a prisão (art. 53, § 2º).',
            ],
          },
          {
            h: 'Como a Teia usa a informação',
            p: [
              'Os dossiês indicam o tribunal em que cada procedimento tramita quando a fonte o diz, porque isso ajuda a entender o ritmo e o estágio. A competência do tribunal não altera o status jurídico: quem está sendo investigado no STF continua "investigado" até que a fonte registre outro estágio.',
            ],
          },
        ],
      },
      en: {
        title: 'Special jurisdiction ("foro privilegiado"): who has it, which court tries them and what it does not mean',
        description: 'What foro por prerrogativa de função is, which officials are tried by the Supreme Court, the Superior Court of Justice and state courts, and what the STF decided in 2018 and 2025.',
        intro:
          '"Foro privilegiado" is the popular name for foro por prerrogativa de função: the rule that decides which court tries certain officials in criminal cases. It changes the court, not the outcome. It is not immunity from prosecution or a guarantee of acquittal.',
        sections: [
          {
            h: 'Who is tried by which court',
            p: [
              'Under the Constitution, the Supreme Federal Court (STF) tries, for common criminal offences, the President, the Vice-President, members of the National Congress, its own justices and the Prosecutor-General (art. 102, I, b). Ministers of State, commanders of the armed forces, members of the superior courts and of the Federal Audit Court, and heads of permanent diplomatic missions are tried by the STF for both common offences and crimes of responsibility (art. 102, I, c, as summarised by the Court itself).',
              'State and Federal District governors are tried by the Superior Court of Justice (STJ) for common offences (art. 105, I, a). Mayors are tried by the state Court of Justice (art. 29, X).',
              'For federal deputies and senators, the rule applies from the issuing of their election certificate (art. 53, § 1).',
            ],
          },
          {
            h: 'What changed: 2018 and 2025',
            p: [
              'In May 2018, ruling on a point of order in AP 937, the STF Plenary held that special jurisdiction applies only to crimes committed during the term of office and related to the functions performed.',
              'In March 2025, in the joint judgment of HC 232627 and Inq 4787 (virtual session ended on 11 March), the STF decided, by majority, that the jurisdiction continues after the official leaves office when the crime was committed in office and because of it, even if the inquiry or the criminal action begins after the term ends. The decision applies immediately and preserves acts already taken. Four justices dissented, holding that the jurisdiction ends with the end of the term.',
              'This position can be revisited. Always check whether the STF has ruled since.',
            ],
          },
          {
            h: 'What the rule does not mean',
            p: [
              'Special jurisdiction does not prevent investigation or trial: it only decides the court. Members of Congress have a different safeguard, suspension (sustação). Once a charge is accepted against a senator or deputy for a crime committed after certification, the STF informs their House, which, on the initiative of a party represented in it and by a majority vote of its members, may suspend the case until the final decision. The request must be considered within 45 days, and the suspension stops the limitation period for as long as the term lasts (art. 53, §§ 3 to 5).',
              'Do not confuse it with immunity for opinions, words and votes (art. 53, main provision) or with the rule that, from certification, members of Congress can only be arrested in flagrante for a non-bailable crime, in which case the House decides by majority on the arrest (art. 53, § 2).',
            ],
          },
          {
            h: 'How Teia uses this information',
            p: [
              'Dossiers say which court a procedure is before when the source says so, because it helps explain pace and stage. The court\'s jurisdiction does not change the legal status: someone under investigation at the STF remains "investigated" until a source records another stage.',
            ],
          },
        ],
      },
      es: {
        title: 'Fuero privilegiado: quién lo tiene, qué tribunal juzga y qué no significa',
        description: 'Qué es el foro por prerrogativa de función, qué autoridades juzgan el STF, el STJ y los tribunales de justicia, y qué decidió el STF en 2018 y 2025.',
        intro:
          '"Foro privilegiado" es el nombre popular del foro por prerrogativa de función: la regla que define qué tribunal juzga a ciertas autoridades en procesos penales. Cambia el tribunal, no el resultado. No es inmunidad frente al proceso ni garantía de absolución.',
        sections: [
          {
            h: 'Quién es juzgado por qué tribunal',
            p: [
              'Según la Constitución, el Supremo Tribunal Federal (STF) juzga, en las infracciones penales comunes, al Presidente de la República, al Vicepresidente, a los miembros del Congreso Nacional, a sus propios ministros y al Procurador General de la República (art. 102, I, b). Los ministros de Estado, los comandantes de las Fuerzas Armadas, los miembros de los tribunales superiores y del Tribunal de Cuentas de la Unión y los jefes de misión diplomática permanente responden ante el STF tanto por delitos comunes como por delitos de responsabilidad (art. 102, I, c, según el resumen de la propia Corte).',
              'Los gobernadores de los estados y del Distrito Federal son juzgados por el Superior Tribunal de Justicia en los delitos comunes (art. 105, I, a). El juzgamiento de los alcaldes corresponde al Tribunal de Justicia (art. 29, X).',
              'En el caso de diputados federales y senadores, la regla rige desde la expedición del diploma (art. 53, § 1).',
            ],
          },
          {
            h: 'Qué cambió: 2018 y 2025',
            p: [
              'En mayo de 2018, al resolver una cuestión de orden en la AP 937, el Pleno del STF fijó que el foro se aplica solo a los delitos cometidos durante el ejercicio del cargo y relacionados con las funciones desempeñadas.',
              'En marzo de 2025, en el juicio conjunto del HC 232627 y del Inq 4787 (sesión virtual concluida el 11/3), el STF decidió por mayoría que el foro continúa tras dejar el cargo cuando el delito se cometió en el cargo y por razón de él, aunque la investigación o la acción penal comiencen después del fin del mandato. La decisión se aplica de inmediato y preserva los actos ya practicados. Cuatro ministros discreparon, al entender que el foro termina con el fin del ejercicio del cargo.',
              'Este criterio puede revisarse. Compruebe siempre si el STF ha decidido algo después.',
            ],
          },
          {
            h: 'Qué no significa la regla',
            p: [
              'El foro no impide la investigación ni el proceso: solo define el tribunal. Los parlamentarios tienen otra protección, la suspensión (sustação). Admitida la denúncia contra un senador o diputado por un delito cometido después de la expedición del diploma, el STF informa a su Cámara, que, por iniciativa de un partido representado en ella y con el voto de la mayoría de sus miembros, puede suspender el curso de la acción hasta la decisión final. La petición debe resolverse en 45 días y la suspensión interrumpe la prescripción mientras dure el mandato (art. 53, §§ 3 a 5).',
              'No hay que confundirlo con la inviolabilidad por opiniones, palabras y votos (art. 53, caput) ni con la regla de que, desde el diploma, los miembros del Congreso solo pueden ser detenidos en flagrante de delito inexcarcelable, caso en que la Cámara decide por mayoría sobre la detención (art. 53, § 2).',
            ],
          },
          {
            h: 'Cómo usa Teia esta información',
            p: [
              'Los dosieres indican ante qué tribunal tramita cada procedimiento cuando la fuente lo dice, porque ayuda a entender el ritmo y la etapa. La competencia del tribunal no altera el estado jurídico: quien es investigado en el STF sigue "investigado" hasta que una fuente registre otra etapa.',
            ],
          },
        ],
      },
    },
  },
  {
    slug: 'cassacao-de-mandato-e-impeachment',
    published: '2026-12-10',
    updated: '2026-12-10',
    examples: ['anoes-orcamento', 'compra-reeleicao', 'operacao-placebo'],
    sources: [{ label: { pt: 'Constituição Federal, arts. 51 (I), 52 (I), 55 e 86', en: 'Federal Constitution, arts. 51 (I), 52 (I), 55 and 86', es: 'Constitución Federal, arts. 51 (I), 52 (I), 55 y 86' }, url: CF }],
    text: {
      pt: {
        title: 'Cassação de mandato e impeachment: como funcionam os ritos',
        description: 'Quando um parlamentar pode perder o mandato, como funciona o processo de impeachment do presidente e por que essas decisões políticas não são condenação criminal.',
        intro:
          'Cassação e impeachment são processos políticos e constitucionais, decididos pelo Legislativo, e têm regras próprias. Eles correm separados do processo criminal na Justiça: uma pessoa pode perder o mandato sem ser condenada, ou ser condenada sem perder o mandato por esse caminho. Este guia descreve as regras da Constituição.',
        sections: [
          {
            h: 'Cassação do mandato de deputado ou senador',
            p: [
              'A Constituição lista os casos em que o deputado ou senador perde o mandato (art. 55): infringir as proibições do art. 54; ter procedimento declarado incompatível com o decoro parlamentar; faltar a mais de um terço das sessões ordinárias em cada sessão legislativa, salvo licença ou missão autorizada; perder ou ter suspensos os direitos políticos; quando a Justiça Eleitoral decretar, nos casos previstos na Constituição; e sofrer condenação criminal em sentença transitada em julgado.',
              'É incompatível com o decoro, além dos casos definidos no regimento interno, o abuso das prerrogativas do cargo ou a percepção de vantagens indevidas (art. 55, § 1º).',
            ],
          },
          {
            h: 'Quem decide e como',
            p: [
              'Nos casos de infração às proibições, falta de decoro e condenação criminal definitiva, a perda do mandato é decidida pela própria Casa (Câmara ou Senado), por maioria absoluta, mediante provocação da Mesa ou de partido representado no Congresso, assegurada ampla defesa (art. 55, § 2º). Nos demais casos (faltas, perda de direitos políticos, decreto da Justiça Eleitoral), a perda é declarada pela Mesa, de ofício ou por provocação, também com ampla defesa (art. 55, § 3º).',
              'A renúncia de parlamentar submetido a processo que possa levar à perda do mandato tem os efeitos suspensos até as deliberações finais (art. 55, § 4º). Ou seja, renunciar no meio do processo não encerra automaticamente o procedimento.',
            ],
          },
          {
            h: 'Impeachment do Presidente da República',
            p: [
              'O impeachment tem duas etapas em Casas diferentes. A Câmara dos Deputados autoriza, por dois terços de seus membros, a instauração de processo contra o Presidente, o Vice-Presidente e ministros de Estado (art. 51, I). O Senado Federal processa e julga o Presidente e o Vice nos crimes de responsabilidade (art. 52, I).',
              'A Constituição distingue as infrações penais comuns, julgadas pelo STF, dos crimes de responsabilidade, julgados pelo Senado (art. 86). O Presidente fica suspenso das funções, nas infrações penais comuns, se o STF receber a denúncia ou queixa-crime e, nos crimes de responsabilidade, após a instauração do processo pelo Senado. Se em 180 dias o julgamento não terminar, o afastamento cessa, sem prejuízo do prosseguimento do processo (art. 86, §§ 1º e 2º).',
              'Enquanto não houver sentença condenatória nas infrações comuns, o Presidente não está sujeito a prisão, e durante o mandato não pode ser responsabilizado por atos estranhos ao exercício de suas funções (art. 86, §§ 3º e 4º).',
            ],
          },
          {
            h: 'Por que não é condenação criminal',
            p: [
              'Cassação e impeachment avaliam a permanência no cargo e são decididos por votação política. Podem ocorrer sem que exista condenação criminal e não a substituem. A Teia registra essas decisões como fatos documentados do vínculo, com a data e a fonte, e mantém separado o estágio do processo criminal.',
            ],
          },
        ],
      },
      en: {
        title: 'Loss of mandate and impeachment: how the procedures work',
        description: 'When a member of Congress can lose their seat, how presidential impeachment works and why these political decisions are not criminal convictions.',
        intro:
          'Loss of mandate (cassação) and impeachment are political and constitutional proceedings, decided by the legislature, with their own rules. They run separately from criminal cases in court: a person can lose a seat without being convicted, or be convicted without losing a seat through this route. This guide describes what the Constitution says.',
        sections: [
          {
            h: 'Loss of the mandate of a deputy or senator',
            p: [
              'The Constitution lists the cases in which a deputy or senator loses their mandate (art. 55): breaching the prohibitions of art. 54; conduct declared incompatible with parliamentary decorum; missing more than one third of the ordinary sessions in a legislative session, unless on authorised leave or mission; losing or having political rights suspended; when the Electoral Court so decrees in the cases set by the Constitution; and receiving a criminal conviction that can no longer be appealed.',
              'Besides the cases defined in each House\'s rules, abuse of the prerogatives of the office or receiving undue advantages is incompatible with decorum (art. 55, § 1).',
            ],
          },
          {
            h: 'Who decides and how',
            p: [
              'For breaches of the prohibitions, lack of decorum and final criminal conviction, loss of the mandate is decided by the House itself (Chamber or Senate), by absolute majority, on the initiative of its Board or of a party represented in Congress, with full right of defence (art. 55, § 2). In the other cases (absences, loss of political rights, Electoral Court decree), the loss is declared by the Board, on its own motion or on request, also with full right of defence (art. 55, § 3).',
              'The resignation of a member facing proceedings that could lead to loss of the mandate has its effects suspended until the final deliberations (art. 55, § 4). In other words, resigning mid-process does not automatically end the procedure.',
            ],
          },
          {
            h: 'Impeachment of the President',
            p: [
              'Impeachment has two stages in different Houses. The Chamber of Deputies authorises, by two thirds of its members, proceedings against the President, the Vice-President and ministers of State (art. 51, I). The Federal Senate tries the President and Vice-President for crimes of responsibility (art. 52, I).',
              'The Constitution distinguishes common criminal offences, tried by the STF, from crimes of responsibility, tried by the Senate (art. 86). The President is suspended from duties, in common offences, if the STF accepts the charge and, in crimes of responsibility, once the Senate opens the proceedings. If the trial is not concluded within 180 days, the suspension ends, without prejudice to the continuation of the proceedings (art. 86, §§ 1 and 2).',
              'Until there is a conviction for common offences, the President cannot be arrested, and during the term cannot be held liable for acts unrelated to the exercise of the office (art. 86, §§ 3 and 4).',
            ],
          },
          {
            h: 'Why it is not a criminal conviction',
            p: [
              'Loss of mandate and impeachment assess whether someone stays in office and are decided by political vote. They can happen without any criminal conviction and do not replace one. Teia records these decisions as documented facts of the link, with date and source, and keeps the criminal-case stage separate.',
            ],
          },
        ],
      },
      es: {
        title: 'Pérdida del mandato e impeachment: cómo funcionan los procedimientos',
        description: 'Cuándo un parlamentario puede perder el escaño, cómo funciona el impeachment del presidente y por qué esas decisiones políticas no son una condena penal.',
        intro:
          'La pérdida del mandato (cassação) y el impeachment son procesos políticos y constitucionales, decididos por el Legislativo, con reglas propias. Corren separados del proceso penal en los tribunales: una persona puede perder el escaño sin ser condenada, o ser condenada sin perderlo por esta vía. Esta guía describe lo que dice la Constitución.',
        sections: [
          {
            h: 'Pérdida del mandato de diputado o senador',
            p: [
              'La Constitución enumera los casos en que un diputado o senador pierde el mandato (art. 55): infringir las prohibiciones del art. 54; tener un procedimiento declarado incompatible con el decoro parlamentario; faltar a más de un tercio de las sesiones ordinarias en cada periodo legislativo, salvo licencia o misión autorizada; perder o tener suspendidos los derechos políticos; cuando lo decrete la Justicia Electoral en los casos previstos en la Constitución; y sufrir condena penal en sentencia firme.',
              'Además de los casos definidos en el reglamento interno, es incompatible con el decoro el abuso de las prerrogativas del cargo o la percepción de ventajas indebidas (art. 55, § 1).',
            ],
          },
          {
            h: 'Quién decide y cómo',
            p: [
              'En los casos de infracción de las prohibiciones, falta de decoro y condena penal firme, la pérdida del mandato la decide la propia Cámara (Diputados o Senado), por mayoría absoluta, a instancia de la Mesa o de un partido representado en el Congreso, con amplia defensa (art. 55, § 2). En los demás casos (faltas, pérdida de derechos políticos, decreto de la Justicia Electoral), la pérdida la declara la Mesa, de oficio o a instancia, también con amplia defensa (art. 55, § 3).',
              'La renuncia de un parlamentario sometido a un proceso que pueda llevar a la pérdida del mandato tiene sus efectos suspendidos hasta las deliberaciones finales (art. 55, § 4). Es decir, renunciar a mitad del proceso no lo extingue automáticamente.',
            ],
          },
          {
            h: 'Impeachment del Presidente de la República',
            p: [
              'El impeachment tiene dos etapas en Cámaras distintas. La Cámara de Diputados autoriza, por dos tercios de sus miembros, la apertura de un proceso contra el Presidente, el Vicepresidente y los ministros de Estado (art. 51, I). El Senado Federal procesa y juzga al Presidente y al Vicepresidente por delitos de responsabilidad (art. 52, I).',
              'La Constitución distingue las infracciones penales comunes, juzgadas por el STF, de los delitos de responsabilidad, juzgados por el Senado (art. 86). El Presidente queda suspendido de sus funciones, en las infracciones penales comunes, si el STF admite la denuncia o querella y, en los delitos de responsabilidad, tras la instauración del proceso por el Senado. Si pasados 180 días el juicio no ha concluido, cesa el apartamiento, sin perjuicio de que el proceso continúe (art. 86, §§ 1 y 2).',
              'Mientras no haya sentencia condenatoria en las infracciones comunes, el Presidente no está sujeto a prisión, y durante el mandato no puede ser responsabilizado por actos ajenos al ejercicio de sus funciones (art. 86, §§ 3 y 4).',
            ],
          },
          {
            h: 'Por qué no es una condena penal',
            p: [
              'La pérdida del mandato y el impeachment valoran la permanencia en el cargo y se deciden por votación política. Pueden darse sin condena penal y no la sustituyen. Teia registra esas decisiones como hechos documentados del vínculo, con fecha y fuente, y mantiene separada la etapa del proceso penal.',
            ],
          },
        ],
      },
    },
  },
  {
    slug: 'glossario-da-corrupcao-politica',
    published: '2026-12-10',
    updated: '2026-12-10',
    examples: ['sanguessugas', 'lava-jato', 'mensalao'],
    sources: [
      { label: { pt: 'Constituição Federal', en: 'Federal Constitution', es: 'Constitución Federal' }, url: CF },
      { label: { pt: 'Código de Processo Penal', en: 'Code of Criminal Procedure', es: 'Código de Proceso Penal' }, url: CPP },
      { label: { pt: 'Lei 12.850/2013 (colaboração premiada)', en: 'Law 12,850/2013 (plea bargain)', es: 'Ley 12.850/2013 (colaboración premiada)' }, url: L12850 },
      { label: { pt: 'Lei 12.846/2013 (Lei Anticorrupção)', en: 'Law 12,846/2013 (Anti-Corruption Law)', es: 'Ley 12.846/2013 (Ley Anticorrupción)' }, url: L12846 },
    ],
    text: {
      pt: {
        title: 'Glossário da corrupção política: os termos que aparecem nos dossiês',
        description: 'Definições curtas de CPI, CPMI, foro, imunidade, cassação, impeachment, decoro, denúncia, delação, leniência e outros termos, com a fonte oficial de cada um.',
        intro:
          'Definições curtas, na ordem alfabética aproximada, dos termos que mais aparecem nos dossiês. Onde há um guia completo, o texto indica qual.',
        sections: [
          { h: 'ANPP (acordo de não persecução penal)', p: ['Acordo proposto pelo Ministério Público a quem confessou infração sem violência ou grave ameaça e com pena mínima inferior a quatro anos, em troca de cumprir condições e não ser denunciado (CPP, art. 28-A). Não é condenação. Veja o guia sobre acordos.'] },
          { h: 'Cassação (perda de mandato)', p: ['Decisão do Legislativo (ou declaração da Mesa) que tira o mandato de um parlamentar nos casos do art. 55 da Constituição. É distinta da condenação criminal. Veja o guia sobre cassação e impeachment.'] },
          { h: 'Colaboração premiada (delação)', p: ['Acordo em que quem colabora com a investigação pode receber perdão judicial, redução de pena ou pena restritiva de direitos (Lei 12.850/2013, art. 4º). As declarações do colaborador sozinhas não bastam para condenar, receber denúncia ou decretar cautelares (art. 4º, § 16). Na Teia, é uma alegação do colaborador.'] },
          { h: 'CPI e CPMI', p: ['A Comissão Parlamentar de Inquérito é criada por requerimento de um terço dos membros da Câmara, do Senado ou das duas Casas em conjunto (nesse último caso, é comumente chamada de CPMI, comissão parlamentar mista de inquérito), para apurar fato determinado por prazo certo. Tem poderes de investigação próprios das autoridades judiciais, e suas conclusões vão ao Ministério Público (Constituição, art. 58, § 3º). Veja o guia sobre CPI.'] },
          { h: 'Crime de responsabilidade e infração penal comum', p: ['A Constituição separa as infrações penais comuns, julgadas pelo STF no caso do Presidente, dos crimes de responsabilidade, julgados pelo Senado (art. 86). O segundo caminho é o do impeachment.'] },
          { h: 'Decoro parlamentar', p: ['Conduta exigida dos parlamentares. Além dos casos do regimento interno, o abuso das prerrogativas do cargo e o recebimento de vantagens indevidas são incompatíveis com o decoro (Constituição, art. 55, § 1º) e podem levar à cassação.'] },
          { h: 'Denúncia', p: ['Peça do Ministério Público que formaliza a acusação, com a exposição do fato, a qualificação do acusado e a classificação do crime (CPP, art. 41). O juiz pode rejeitá-la (art. 395) ou recebê-la, e então a pessoa se torna ré (art. 396). Veja o guia sobre estágios do processo penal.'] },
          { h: 'Diplomação', p: ['Ato da Justiça Eleitoral que atesta a eleição. Para deputados e senadores, o foro no STF e a proteção contra prisão fora do flagrante inafiançável valem desde a expedição do diploma (Constituição, art. 53, §§ 1º e 2º).'] },
          { h: 'Foro por prerrogativa de função ("foro privilegiado")', p: ['Regra que define o tribunal que julga certas autoridades em processos criminais. Muda o tribunal, não o resultado. Veja o guia sobre foro.'] },
          { h: 'Impeachment', p: ['Processo de responsabilização do Presidente da República por crime de responsabilidade: a Câmara autoriza por dois terços e o Senado julga (Constituição, arts. 51, I, 52, I e 86).'] },
          { h: 'Imunidade parlamentar', p: ['Deputados e senadores são invioláveis, civil e penalmente, por quaisquer de suas opiniões, palavras e votos (Constituição, art. 53, caput). Desde a diplomação, só podem ser presos em flagrante de crime inafiançável, e a Casa decide por maioria sobre a prisão (§ 2º). Imunidade não impede investigação e não é o mesmo que foro.'] },
          { h: 'Indiciamento', p: ['Ato do delegado de polícia, fundamentado, que indica autoria, materialidade e circunstâncias (Lei 12.830/2013, art. 2º, § 6º). Não é acusação formal na Justiça.'] },
          { h: 'Inquérito', p: ['Procedimento de investigação, em geral conduzido pelo delegado de polícia, para apurar circunstâncias, materialidade e autoria de infrações penais (Lei 12.830/2013, art. 2º, § 1º). Pode terminar em arquivamento.'] },
          { h: 'Leniência (acordo de leniência)', p: ['Acordo com empresas que colaboram com a investigação de atos lesivos à administração pública (Lei 12.846/2013, art. 16). Reduz sanções e multa, mas não exime a empresa de reparar o dano (art. 16, §§ 2º e 3º). Não é condenação.'] },
          { h: 'Réu', p: ['Quem responde a uma ação penal depois de a denúncia ser recebida pelo juiz. Ser réu não é ser culpado: a Constituição só considera alguém culpado com o trânsito em julgado de sentença penal condenatória (art. 5º, LVII).'] },
          { h: 'Sustação do processo', p: ['Possibilidade de a Câmara ou o Senado, por maioria e por iniciativa de partido nela representado, sustar o andamento de ação penal contra um de seus membros, por crime ocorrido após a diplomação. Suspende a prescrição enquanto durar o mandato (Constituição, art. 53, §§ 3º a 5º).'] },
          { h: 'Trânsito em julgado', p: ['Momento em que uma decisão deixa de poder ser contestada por recurso. É o marco que a Constituição usa para considerar alguém culpado (art. 5º, LVII). A Teia só escreve "condenado com trânsito em julgado" quando a fonte confirma esse marco.'] },
        ],
      },
      en: {
        title: 'Glossary of political corruption: terms used in the dossiers',
        description: 'Short definitions of CPI, CPMI, foro, immunity, loss of mandate, impeachment, decorum, charge, plea bargain, leniency and other terms, with the official source for each.',
        intro:
          'Short definitions, in rough alphabetical order, of the terms that appear most in the dossiers. Where a full guide exists, the entry says which.',
        sections: [
          { h: 'ANPP (non-prosecution agreement)', p: ['An agreement offered by the prosecutors to someone who confessed an offence without violence or serious threat and with a minimum penalty under four years, in exchange for meeting conditions and not being charged (Code of Criminal Procedure, art. 28-A). It is not a conviction. See the guide on agreements.'] },
          { h: 'Cassação (loss of mandate)', p: ['A decision of the legislature (or a declaration by its Board) removing a member from office in the cases of art. 55 of the Constitution. It is distinct from a criminal conviction. See the guide on loss of mandate and impeachment.'] },
          { h: 'Colaboração premiada (plea bargain, "delação")', p: ['An agreement under which someone who cooperates with the investigation may receive judicial pardon, a reduced sentence or a non-custodial penalty (Law 12,850/2013, art. 4). The cooperator\'s statements alone are not enough to convict, accept a charge or order precautionary measures (art. 4, § 16). On Teia it is an allegation by the cooperator.'] },
          { h: 'CPI and CPMI', p: ['A Parliamentary Commission of Inquiry is created on the request of one third of the members of the Chamber, the Senate or both Houses together (in that last case it is commonly called a CPMI, a joint parliamentary commission of inquiry), to investigate a specific fact for a fixed term. It has investigative powers of judicial authorities, and its conclusions go to the Public Prosecution Service (Constitution, art. 58, § 3). See the guide on CPIs.'] },
          { h: 'Crime of responsibility and common criminal offence', p: ['The Constitution separates common criminal offences, tried by the STF in the President\'s case, from crimes of responsibility, tried by the Senate (art. 86). The second route is impeachment.'] },
          { h: 'Parliamentary decorum', p: ['Conduct required of members of Congress. Besides the cases in each House\'s rules, abuse of the prerogatives of the office and receiving undue advantages are incompatible with decorum (Constitution, art. 55, § 1) and can lead to loss of the mandate.'] },
          { h: 'Denúncia (criminal charge)', p: ['The document by which the prosecutors formalise an accusation, setting out the facts, identifying the accused and classifying the offence (Code of Criminal Procedure, art. 41). The judge may reject it (art. 395) or accept it, and the person then becomes a defendant (art. 396). See the guide on stages of a criminal case.'] },
          { h: 'Diplomação (election certification)', p: ['The Electoral Court act certifying an election. For deputies and senators, trial by the STF and protection from arrest except in flagrante for a non-bailable crime apply from the issuing of the certificate (Constitution, art. 53, §§ 1 and 2).'] },
          { h: 'Foro por prerrogativa de função ("foro privilegiado")', p: ['The rule deciding which court tries certain officials in criminal cases. It changes the court, not the outcome. See the guide on foro.'] },
          { h: 'Impeachment', p: ['The procedure to hold the President accountable for a crime of responsibility: the Chamber authorises it by two thirds and the Senate tries it (Constitution, arts. 51, I, 52, I and 86).'] },
          { h: 'Parliamentary immunity', p: ['Deputies and senators are inviolable, civilly and criminally, for any opinions, words and votes (Constitution, art. 53, main provision). From certification they can only be arrested in flagrante for a non-bailable crime, and the House decides by majority on the arrest (§ 2). Immunity does not prevent investigation and is not the same as foro.'] },
          { h: 'Indiciamento (police indictment)', p: ['A reasoned act of the police chief indicating authorship, material facts and circumstances (Law 12,830/2013, art. 2, § 6). It is not a formal accusation in court.'] },
          { h: 'Inquérito (inquiry)', p: ['An investigation procedure, generally led by the police chief, to establish the circumstances, material facts and authorship of offences (Law 12,830/2013, art. 2, § 1). It can end in closure.'] },
          { h: 'Leniência (leniency agreement)', p: ['An agreement with companies that cooperate in investigating acts harming the public administration (Law 12,846/2013, art. 16). It reduces sanctions and the fine, but does not release the company from repairing the damage (art. 16, §§ 2 and 3). It is not a conviction.'] },
          { h: 'Réu (defendant)', p: ['Someone who answers a criminal action after the judge accepts the charge. Being a defendant is not being guilty: the Constitution only considers someone guilty once a criminal conviction is final (art. 5, LVII).'] },
          { h: 'Sustação (suspension of a case)', p: ['The possibility for the Chamber or the Senate, by majority and on the initiative of a party represented in it, to suspend a criminal action against one of its members for a crime committed after certification. It stops the limitation period while the term lasts (Constitution, art. 53, §§ 3 to 5).'] },
          { h: 'Trânsito em julgado (final judgment)', p: ['The moment a decision can no longer be challenged by appeal. It is the milestone the Constitution uses to consider someone guilty (art. 5, LVII). Teia writes "convicted, final" only when a source confirms this milestone.'] },
        ],
      },
      es: {
        title: 'Glosario de la corrupción política: los términos que aparecen en los dosieres',
        description: 'Definiciones breves de CPI, CPMI, foro, inmunidad, pérdida del mandato, impeachment, decoro, denuncia, colaboración premiada, lenidad y otros términos, con la fuente oficial de cada uno.',
        intro:
          'Definiciones breves, en orden alfabético aproximado, de los términos que más aparecen en los dosieres. Donde hay una guía completa, la entrada lo indica.',
        sections: [
          { h: 'ANPP (acuerdo de no persecución penal)', p: ['Acuerdo que propone el Ministerio Público a quien confesó una infracción sin violencia ni grave amenaza y con pena mínima inferior a cuatro años, a cambio de cumplir condiciones y no ser denunciado (Código de Proceso Penal, art. 28-A). No es condena. Véase la guía sobre acuerdos.'] },
          { h: 'Cassação (pérdida del mandato)', p: ['Decisión del Legislativo (o declaración de la Mesa) que retira el mandato a un parlamentario en los casos del art. 55 de la Constitución. Es distinta de la condena penal. Véase la guía sobre pérdida del mandato e impeachment.'] },
          { h: 'Colaboración premiada (delação)', p: ['Acuerdo por el que quien colabora con la investigación puede recibir perdón judicial, reducción de pena o pena restrictiva de derechos (Ley 12.850/2013, art. 4). Las declaraciones del colaborador por sí solas no bastan para condenar, admitir una denúncia ni decretar medidas cautelares (art. 4, § 16). En Teia es una alegación del colaborador.'] },
          { h: 'CPI y CPMI', p: ['La Comisión Parlamentaria de Investigación se crea a petición de un tercio de los miembros de la Cámara, del Senado o de ambas Cámaras en conjunto (en este último caso se la llama comúnmente CPMI, comisión parlamentaria mixta de investigación), para investigar un hecho determinado por un plazo cierto. Tiene poderes de investigación propios de las autoridades judiciales y sus conclusiones se remiten al Ministerio Público (Constitución, art. 58, § 3). Véase la guía sobre CPI.'] },
          { h: 'Delito de responsabilidad e infracción penal común', p: ['La Constitución separa las infracciones penales comunes, juzgadas por el STF en el caso del Presidente, de los delitos de responsabilidad, juzgados por el Senado (art. 86). La segunda vía es la del impeachment.'] },
          { h: 'Decoro parlamentario', p: ['Conducta exigida a los parlamentarios. Además de los casos del reglamento interno, el abuso de las prerrogativas del cargo y la percepción de ventajas indebidas son incompatibles con el decoro (Constitución, art. 55, § 1) y pueden llevar a la pérdida del mandato.'] },
          { h: 'Denúncia', p: ['Escrito del Ministerio Público que formaliza la acusación, con la exposición del hecho, la identificación del acusado y la clasificación del delito (Código de Proceso Penal, art. 41). El juez puede rechazarla (art. 395) o admitirla, y la persona pasa a ser réu (art. 396). Véase la guía sobre etapas del proceso penal.'] },
          { h: 'Diplomação (expedición del diploma)', p: ['Acto de la Justicia Electoral que acredita la elección. Para diputados y senadores, el foro en el STF y la protección frente a la detención salvo flagrante de delito inexcarcelable rigen desde la expedición del diploma (Constitución, art. 53, §§ 1 y 2).'] },
          { h: 'Foro por prerrogativa de función ("foro privilegiado")', p: ['Regla que define qué tribunal juzga a ciertas autoridades en procesos penales. Cambia el tribunal, no el resultado. Véase la guía sobre el foro.'] },
          { h: 'Impeachment', p: ['Proceso para exigir responsabilidad al Presidente de la República por delito de responsabilidad: la Cámara lo autoriza por dos tercios y el Senado juzga (Constitución, arts. 51, I, 52, I y 86).'] },
          { h: 'Inmunidad parlamentaria', p: ['Diputados y senadores son inviolables, civil y penalmente, por cualesquiera de sus opiniones, palabras y votos (Constitución, art. 53, caput). Desde el diploma solo pueden ser detenidos en flagrante de delito inexcarcelable, y la Cámara decide por mayoría sobre la detención (§ 2). La inmunidad no impide la investigación y no es lo mismo que el foro.'] },
          { h: 'Indiciamento', p: ['Acto fundamentado del delegado de policía que indica autoría, materialidad y circunstancias (Ley 12.830/2013, art. 2, § 6). No es una acusación formal ante la justicia.'] },
          { h: 'Inquérito', p: ['Procedimiento de investigación, en general dirigido por el delegado de policía, para determinar circunstancias, materialidad y autoría de infracciones penales (Ley 12.830/2013, art. 2, § 1). Puede terminar archivado.'] },
          { h: 'Lenidad (acuerdo de leniência)', p: ['Acuerdo con empresas que colaboran en la investigación de actos lesivos contra la administración pública (Ley 12.846/2013, art. 16). Reduce sanciones y multa, pero no exime a la empresa de reparar el daño (art. 16, §§ 2 y 3). No es condena.'] },
          { h: 'Réu (acusado en proceso)', p: ['Quien responde a una acción penal después de que el juez admite la denúncia. Ser réu no es ser culpable: la Constitución solo considera culpable a alguien cuando la sentencia penal condenatoria es firme (art. 5, LVII).'] },
          { h: 'Sustação (suspensión del proceso)', p: ['Posibilidad de que la Cámara o el Senado, por mayoría y a iniciativa de un partido representado en ella, suspenda el curso de una acción penal contra uno de sus miembros por un delito cometido tras la expedición del diploma. Suspende la prescripción mientras dure el mandato (Constitución, art. 53, §§ 3 a 5).'] },
          { h: 'Trânsito em julgado (sentencia firme)', p: ['Momento en que una decisión ya no puede impugnarse mediante recurso. Es el hito que usa la Constitución para considerar culpable a alguien (art. 5, LVII). Teia solo escribe "condenado con sentencia firme" cuando una fuente confirma ese hito.'] },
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
  'operacao-make-up': 'Operação Make Up (emendas ao ICB e à ANC)',
  'operacao-cavalo-de-troia': 'Operação Cavalo de Troia (concessão do lixo de Bauru)',
  'compra-reeleicao': 'Compra de Votos da Reeleição',
  'operacao-placebo': 'Operação Placebo / Compras da Pandemia no RJ',
};

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
