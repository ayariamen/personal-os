// calculations.js - Core academic, priority, and simulation algorithms

export const OFFICIAL_DIVISOR = 15.5;
export const TARGET_GRADE = 15.0;

/**
 * Calculates confirmed and projected grades for a single subject.
 */
export function calculateSubjectGrade(subject, useHypothetical = false) {
  const grades = useHypothetical && subject.hypotheticalGrades 
    ? { ...subject.confirmedGrades, ...subject.hypotheticalGrades }
    : subject.confirmedGrades;

  const cc = grades.cc ?? 0;
  const hasCC = grades.cc !== null && grades.cc !== undefined;

  if (subject.regime === "EXAM") {
    // Formula: 70% Final Exam + 30% Continuous Assessment
    const exam = grades.exam;
    const hasExam = exam !== null && exam !== undefined;

    const currentConfirmed = hasExam && hasCC
      ? (0.3 * cc) + (0.7 * exam)
      : hasCC ? cc : 0;

    const projected = hasExam 
      ? (0.3 * cc) + (0.7 * exam)
      : hasCC ? (0.3 * cc) + (0.7 * (grades.hypotheticalExam ?? cc)) : 0;

    return {
      currentConfirmed: Number(currentConfirmed.toFixed(2)),
      projected: Number(projected.toFixed(2)),
      isComplete: hasExam && hasCC,
      hasCC,
      hasExam,
      regime: "EXAM",
      coefficient: subject.coefficient,
      weightedConfirmedPoints: currentConfirmed * subject.coefficient,
      weightedProjectedPoints: projected * subject.coefficient
    };
  } else {
    // Regime DS: 20% CC + 40% DS1 + 40% DS2
    const ds1 = grades.ds1;
    const ds2 = grades.ds2;
    const hasDs1 = ds1 !== null && ds1 !== undefined;
    const hasDs2 = ds2 !== null && ds2 !== undefined;

    let confirmedPoints = 0;
    let confirmedWeights = 0;

    if (hasCC) { confirmedPoints += 0.2 * cc; confirmedWeights += 0.2; }
    if (hasDs1) { confirmedPoints += 0.4 * ds1; confirmedWeights += 0.4; }
    if (hasDs2) { confirmedPoints += 0.4 * ds2; confirmedWeights += 0.4; }

    const currentConfirmed = confirmedWeights > 0 
      ? confirmedPoints / confirmedWeights 
      : 0;

    // Projected: fill in missing DS2 with DS1 or CC if not hypothetically provided
    const projectedDs2 = hasDs2 ? ds2 : (grades.hypotheticalDs2 ?? (hasDs1 ? ds1 : cc));
    const projected = (0.2 * cc) + (0.4 * (hasDs1 ? ds1 : cc)) + (0.4 * projectedDs2);

    return {
      currentConfirmed: Number(currentConfirmed.toFixed(2)),
      projected: Number(projected.toFixed(2)),
      isComplete: hasCC && hasDs1 && hasDs2,
      hasCC,
      hasDs1,
      hasDs2,
      regime: "DS",
      coefficient: subject.coefficient,
      weightedConfirmedPoints: currentConfirmed * subject.coefficient,
      weightedProjectedPoints: projected * subject.coefficient
    };
  }
}

/**
 * Calculates weighted university average using the exact user-specified divisor (15.5).
 */
export function calculateUniversityMetrics(subjects, useHypothetical = false, divisor = OFFICIAL_DIVISOR) {
  let totalProjectedWeightedPoints = 0;
  let totalConfirmedWeightedPoints = 0;
  let totalSumOfCoefficients = 0;
  let confirmedCoeffWeight = 0;

  const subjectResults = subjects.map(sub => {
    const res = calculateSubjectGrade(sub, useHypothetical);
    totalProjectedWeightedPoints += res.weightedProjectedPoints;
    totalConfirmedWeightedPoints += res.weightedConfirmedPoints;
    totalSumOfCoefficients += sub.coefficient;
    if (res.isComplete) {
      confirmedCoeffWeight += sub.coefficient;
    }
    return {
      ...sub,
      metrics: res,
      contributionToAverage: Number((res.weightedProjectedPoints / divisor).toFixed(2))
    };
  });

  const projectedAverage = Number((totalProjectedWeightedPoints / divisor).toFixed(2));
  const currentConfirmedAverage = Number((totalConfirmedWeightedPoints / divisor).toFixed(2));
  const gapToTarget = Number((TARGET_GRADE - projectedAverage).toFixed(2));
  const progressPercent = Math.min(100, Math.max(0, Number(((projectedAverage / TARGET_GRADE) * 100).toFixed(1))));

  return {
    projectedAverage,
    currentConfirmedAverage,
    target: TARGET_GRADE,
    divisor,
    gapToTarget,
    progressPercent,
    totalSumOfCoefficients,
    subjectResults,
    isTargetAchieved: projectedAverage >= TARGET_GRADE
  };
}

/**
 * Solves what final score is required to achieve a specific target in a subject.
 */
export function calculateRequiredMark(subject, target = TARGET_GRADE) {
  const { confirmedGrades } = subject;
  const cc = confirmedGrades.cc ?? 10;

  if (subject.regime === "EXAM") {
    // target = 0.3 * cc + 0.7 * exam
    // exam = (target - 0.3 * cc) / 0.7
    const requiredExam = (target - 0.3 * cc) / 0.7;
    return {
      assessmentName: "Examen Final (70%)",
      requiredScore: Number(requiredExam.toFixed(2)),
      isPossible: requiredExam <= 20.0,
      isTrivial: requiredExam <= 0.0,
      description: requiredExam > 20
        ? `Mathematically impossible to reach ${target}/20 with current CC of ${cc}/20 (Needs ${requiredExam.toFixed(1)}/20)`
        : requiredExam <= 0
        ? `Target ${target}/20 already secured by continuous assessment!`
        : `Score at least ${requiredExam.toFixed(2)}/20 on the Final Exam to secure ${target}/20.`
    };
  } else {
    // DS regime: target = 0.2 * cc + 0.4 * ds1 + 0.4 * ds2
    const ds1 = confirmedGrades.ds1 ?? 10;
    // ds2 = (target - 0.2 * cc - 0.4 * ds1) / 0.4
    const requiredDs2 = (target - 0.2 * cc - 0.4 * ds1) / 0.4;
    return {
      assessmentName: "Devoir Surveillé 2 (40%)",
      requiredScore: Number(requiredDs2.toFixed(2)),
      isPossible: requiredDs2 <= 20.0,
      isTrivial: requiredDs2 <= 0.0,
      description: requiredDs2 > 20
        ? `Needs ${requiredDs2.toFixed(1)}/20 on DS2 (exceeds 20)`
        : requiredDs2 <= 0
        ? `Target ${target}/20 already guaranteed from CC and DS1!`
        : `Score at least ${requiredDs2.toFixed(2)}/20 on DS2 to secure ${target}/20.`
    };
  }
}

/**
 * Calculates what the remaining assessments across the university need to average
 * to hit 15.00/20 overall.
 */
export function calculateGlobalRequiredAverage(subjects, target = TARGET_GRADE, divisor = OFFICIAL_DIVISOR) {
  const targetTotalPoints = target * divisor; // e.g. 15 * 15.5 = 232.5 points
  let confirmedPoints = 0;
  let remainingWeightedCoeff = 0;

  subjects.forEach(sub => {
    const grades = sub.confirmedGrades;
    const cc = grades.cc ?? null;

    if (sub.regime === "EXAM") {
      if (cc !== null && grades.exam !== null) {
        confirmedPoints += (0.3 * cc + 0.7 * grades.exam) * sub.coefficient;
      } else if (cc !== null) {
        confirmedPoints += (0.3 * cc) * sub.coefficient;
        remainingWeightedCoeff += 0.7 * sub.coefficient;
      } else {
        remainingWeightedCoeff += 1.0 * sub.coefficient;
      }
    } else {
      // DS regime
      let subConfirmed = 0;
      let subRemaining = 0;
      if (cc !== null) subConfirmed += 0.2 * cc; else subRemaining += 0.2;
      if (grades.ds1 !== null) subConfirmed += 0.4 * grades.ds1; else subRemaining += 0.4;
      if (grades.ds2 !== null) subConfirmed += 0.4 * grades.ds2; else subRemaining += 0.4;

      confirmedPoints += subConfirmed * sub.coefficient;
      remainingWeightedCoeff += subRemaining * sub.coefficient;
    }
  });

  const neededPoints = targetTotalPoints - confirmedPoints;
  const requiredAverageOnRemaining = remainingWeightedCoeff > 0 
    ? neededPoints / remainingWeightedCoeff 
    : 0;

  return {
    targetTotalPoints: Number(targetTotalPoints.toFixed(1)),
    confirmedPoints: Number(confirmedPoints.toFixed(1)),
    neededPoints: Number(neededPoints.toFixed(1)),
    remainingWeightedCoeff: Number(remainingWeightedCoeff.toFixed(2)),
    requiredAverage: Number(requiredAverageOnRemaining.toFixed(2)),
    isFeasible: requiredAverageOnRemaining <= 20.0
  };
}

/**
 * Dynamic Study Priority Heuristic Algorithm.
 * Returns sorted recommendations answering: "What should I study right now?"
 */
export function computeStudyPriorities(subjects, timetableSlots) {
  const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  // Use current local day or simulate from Wednesday active slots
  const currentDay = "Wednesday"; // Context shows upcoming Wednesday slots

  return subjects.map(subject => {
    let score = 0;
    const reasons = [];

    // Factor 1: Timetable Upcoming Proximity & Format
    const nextSlot = timetableSlots.find(slot => slot.subjectId === subject.id && slot.status === "upcoming");
    if (nextSlot) {
      score += 25;
      if (nextSlot.format === "TD") {
        score += 20;
        reasons.push(`Next class is a ${nextSlot.format} on ${nextSlot.day} (${nextSlot.time})`);
        if (nextSlot.tdCompleted === false) {
          score += 35; // Critical boost!
          reasons.push("TD exercises are incomplete");
        }
      } else if (nextSlot.format === "TP") {
        score += 15;
        reasons.push(`Upcoming hands-on lab (${nextSlot.format})`);
        if (nextSlot.tpCompleted === false) {
          score += 30;
          reasons.push("Lab work pending completion");
        }
      } else {
        reasons.push(`Lecture (${nextSlot.format}) scheduled for ${nextSlot.day}`);
      }
    }

    // Factor 2: Coefficient Weight Impact (2.0 = 2x, 1.5 = 1.5x)
    const coeffBonus = subject.coefficient * 15;
    score += coeffBonus;
    if (subject.coefficient >= 1.5) {
      reasons.push(`High academic coefficient (${subject.coefficient}x)`);
    }

    // Factor 3: Target Gap (< 15/20)
    const subjectMetrics = calculateSubjectGrade(subject, false);
    const hasAnyGrade = subjectMetrics.hasCC || subjectMetrics.hasExam || subjectMetrics.hasDs1 || subjectMetrics.hasDs2;
    if (hasAnyGrade) {
      if (subjectMetrics.projected < TARGET_GRADE) {
        const gap = TARGET_GRADE - subjectMetrics.projected;
        score += gap * 15;
        reasons.push(`Projected at ${subjectMetrics.projected}/20 (Below 15.0 target)`);
      }
    } else {
      score += 20;
      reasons.push(`First grades pending (Aiming for 15.00+ benchmark)`);
    }

    // Factor 4: Topic Mastery Weaknesses / Unstarted
    const weakOrUnstarted = (subject.topics || []).filter(t => t.mastery < 60);
    if (weakOrUnstarted.length > 0) {
      score += weakOrUnstarted.length * 8;
      const unstartedCount = weakOrUnstarted.filter(t => t.mastery === 0).length;
      if (unstartedCount === weakOrUnstarted.length) {
        reasons.push(`${unstartedCount} core topic(s) to study`);
      } else {
        reasons.push(`${weakOrUnstarted.length} focus topic(s): ${weakOrUnstarted.map(w => w.name.split(':')[0]).slice(0, 2).join(', ')}`);
      }
    }

    return {
      subject,
      priorityScore: Math.round(score),
      reasons,
      nextSlot,
      subjectMetrics
    };
  }).sort((a, b) => b.priorityScore - a.priorityScore);
}
