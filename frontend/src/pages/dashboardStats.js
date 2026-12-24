export function summarize(opportunities) {
    const stages = { new: 0, qualified: 0, proposal: 0, negotiation: 0, won: 0, lost: 0 };
    let openValue = 0;
    let wonValue = 0;
    const deadlines = [];

    for (const deal of opportunities) {
        stages[deal.status]++;
        if (deal.status === "won") {
            wonValue += deal.amount;
        } else if (deal.status !== "lost") {
            openValue += deal.amount;
            if (deal.expectedCloseDate) deadlines.push(deal);
        }
    }

    const closed = stages.won + stages.lost;
    return {
        stages,
        openCount: opportunities.length - closed,
        openValue,
        wonValue,
        winRate: closed ? Math.round(100 * stages.won / closed) : null,
        deadlines: deadlines.sort((a, b) => a.expectedCloseDate.localeCompare(b.expectedCloseDate)).slice(0, 5),
    };
}
