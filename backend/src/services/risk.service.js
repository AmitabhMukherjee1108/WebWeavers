export function calculateRiskScore(asteroid){
    let score =0;
    if(asteroid.isHazardous){
        score+=40;
    }
    if(asteroid.diameterKm>0.5){
        score+=25;
    }
    else if(asteroid.diameterKm>0.1){
        score+=15;
    }
    else{
        score+=5
    }
    if(asteroid.velocityKmph!=null){
        if(asteroid.missDistanceKm<1000000){
            score+=25;
        }
        else if(asteroid.missDistanceKm<5000000){
            score+=15;
        }
        else{
            score+=5;
        }
    }
    if(asteroid.velocityKmph!=null){
        if(asteroid.velocityKmph>70000){
            score+=10;
        }
        else if(asteroid.velocityKmph>40000){
            score+=5;
        }
        else{
            score+=5;
        }
    }
    if(score>100){
        score=100;
    }
    let riskLevel="Low";
    if(score>70){
        riskLevel="High"
    }
    else if(score>40){
        riskLevel="Medium"
    }
    return {
        riskScore:score,
        riskLevel:riskLevel,
    }
}